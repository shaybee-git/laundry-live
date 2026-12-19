import {
  API_ROUTES,
  Basket,
  CreateCustomPiece,
  type OrderDetail,
  OrderDetail as OrderDetailSchema,
  Checkout,
  Promo,
  RespondToQuote,
  SetBasketItem,
  SetLineQuantity,
  UpdateBasket,
} from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import { promosFor, slotWindow } from '../db/pricing';
import { db } from '../db/store';
import { basketView } from '../db/views';
import { newId } from '../lib/ids';
import {
  MockHttpError,
  apiError,
  guard,
  mockUrl,
  readBody,
  requireIdempotencyKey,
  requireSession,
  respond,
} from '../lib/http';
import { minutesAgo } from '../lib/time';

/** A simulated admin sends the quote this long after a custom piece is added. */
const QUOTE_AFTER_MS = 15_000;

const touch = () => {
  db.basket.updatedAt = new Date().toISOString();
};

const lineParam = (params: Record<string, unknown>): string => {
  const id = params.lineId;
  if (typeof id !== 'string') throw new MockHttpError(apiError('NOT_FOUND', 'Line not found.'));
  return id;
};

/** Guests have a basket too (kept per device); checkout needs a session. */
export const basketHandlers = [
  http.get(mockUrl(API_ROUTES.basket), () => respond(Basket, basketView())),

  http.put(
    mockUrl(API_ROUTES.basketItems),
    guard(async ({ request }) => {
      const { itemId, service, quantity } = await readBody(request, SetBasketItem);
      const item = db.items.find((candidate) => candidate.id === itemId);
      if (!item?.visible || !item.prices[service])
        return apiError('NOT_FOUND', 'That item is not offered for this service.');
      const existing = db.basket.lines.find(
        (line) => line.itemId === itemId && line.service === service,
      );
      if (quantity === 0) {
        db.basket.lines = db.basket.lines.filter((line) => line !== existing);
      } else if (existing) {
        existing.quantity = quantity;
      } else {
        db.basket.lines.push({ id: newId(), itemId, service, quantity, custom: null });
      }
      touch();
      return respond(Basket, basketView());
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.basketLine),
    guard(async ({ request, params }) => {
      const id = lineParam(params);
      const { quantity } = await readBody(request, SetLineQuantity);
      const line = db.basket.lines.find((candidate) => candidate.id === id);
      if (!line) return apiError('NOT_FOUND', 'Line not found.');
      if (quantity === 0)
        db.basket.lines = db.basket.lines.filter((candidate) => candidate !== line);
      else line.quantity = quantity;
      touch();
      return respond(Basket, basketView());
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.basketCustomPieces),
    guard(async ({ request }) => {
      const piece = await readBody(request, CreateCustomPiece);
      db.basket.lines.push({
        id: newId(),
        itemId: null,
        service: piece.service,
        quantity: piece.quantity,
        custom: {
          name: piece.name,
          fabric: piece.fabric,
          notes: piece.notes,
          status: 'QUOTE_PENDING',
          quotedPrice: null,
          quoteAt: Date.now() + QUOTE_AFTER_MS,
        },
      });
      touch();
      return respond(Basket, basketView(), 201);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.basketLineQuote),
    guard(async ({ request, params }) => {
      const id = lineParam(params);
      const { accept } = await readBody(request, RespondToQuote);
      basketView(); // settles any quote that is due
      const line = db.basket.lines.find((candidate) => candidate.id === id);
      if (!line?.custom) return apiError('NOT_FOUND', 'Line not found.');
      if (line.custom.status !== 'QUOTED')
        return apiError('CONFLICT', 'This piece has no quote to answer yet.');
      if (accept) line.custom.status = 'ACCEPTED';
      else db.basket.lines = db.basket.lines.filter((candidate) => candidate !== line);
      touch();
      return respond(Basket, basketView());
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.basket),
    guard(async ({ request }) => {
      const update = await readBody(request, UpdateBasket);
      if (update.promoCode !== undefined) {
        if (update.promoCode === null || update.promoCode === '') {
          db.basket.promoCode = null;
        } else {
          const subtotal = basketView().totals.subtotal;
          const promo = promosFor(subtotal, db.orders.length > 0).find(
            (p) => p.code === update.promoCode,
          );
          if (!promo) return apiError('NOT_FOUND', 'That code does not exist.');
          if (!promo.eligible)
            return apiError('PROMO_NOT_ELIGIBLE', 'This code is not available on your account.');
          db.basket.promoCode = promo.code;
        }
      }
      if (update.slot) {
        if (!slotWindow(update.slot.day, update.slot.slotId))
          return apiError('SLOT_FULL', 'That slot is no longer available.');
        db.basket.slot = update.slot;
      }
      if (update.addressId !== undefined) {
        if (!db.addresses.some((address) => address.id === update.addressId))
          return apiError('NOT_FOUND', 'Address not found.');
        db.basket.addressId = update.addressId;
      }
      if (update.express !== undefined) db.basket.express = update.express;
      if (update.care !== undefined) db.basket.care = update.care;
      if (update.useCredit !== undefined) db.basket.useCredit = update.useCredit;
      touch();
      return respond(Basket, basketView());
    }),
  ),

  http.get(mockUrl(API_ROUTES.promos), () =>
    respond(z.array(Promo), promosFor(basketView().totals.subtotal, db.orders.length > 0)),
  ),

  http.post(
    mockUrl(API_ROUTES.checkout),
    guard(async ({ request }) => {
      requireSession(request);
      const key = requireIdempotencyKey(request);
      const { paymentMethodId } = await readBody(request, Checkout);
      const replay = db.idempotency.get(key);
      if (replay) return respond(OrderDetailSchema, replay as OrderDetail, 201);

      const basket = basketView();
      const method = db.paymentMethods.find((candidate) => candidate.id === paymentMethodId);
      if (!method) return apiError('NOT_FOUND', 'Payment method not found.');
      if (method.needsLinking)
        return apiError('CONFLICT', 'Link this wallet before paying with it.');
      if (basket.lines.length === 0) return apiError('CONFLICT', 'Your basket is empty.');
      if (basket.awaitingQuote)
        return apiError('CONFLICT', 'Accept the quote for your custom piece first.');
      if (!basket.pickup || !basket.delivery) return apiError('SLOT_FULL', 'Pick a pickup slot.');
      const address = db.addresses.find((candidate) => candidate.id === basket.addressId);
      if (!address) return apiError('CONFLICT', 'Pick a pickup address.');

      const totals = basket.totals;
      if (method.kind === 'wallet') {
        if (db.wallet.balance < totals.total)
          return apiError('PAYMENT_DECLINED', 'Not enough balance in your wallet.');
        db.wallet.balance -= totals.total;
      }
      if (totals.credit > 0) db.wallet.referralCredit -= totals.credit;

      const number = `DH-${db.nextOrderNumber}`;
      db.nextOrderNumber += 1;
      const now = new Date().toISOString();
      const order: OrderDetail = {
        id: newId(),
        number,
        status: 'PLACED',
        pieces: totals.pieces,
        total: totals.total,
        summary: `${totals.pieces} pieces`,
        placedAt: now,
        pickup: basket.pickup,
        delivery: basket.delivery,
        etaMinutes: null,
        progress: 0.08,
        myRating: null,
        deliveredAt: null,
        lines: basket.lines.map((line) => ({
          name: line.name,
          service: line.service,
          quantity: line.quantity,
          lineTotal: line.lineTotal ?? 0,
        })),
        events: [{ status: 'PLACED', at: now }],
        bill: { ...totals, promoCode: basket.promoCode },
        payment: { kind: method.kind, label: method.label, paid: method.kind !== 'cod' },
        address: { label: address.label, area: address.area },
        rider: null,
        deliveryCode: null,
        canCancel: true,
        canReschedule: true,
      };
      db.orders.unshift(order);
      if (method.kind !== 'cod') {
        db.ledger.unshift({
          id: newId(),
          kind: 'order',
          title: `Order ${number}`,
          at: now,
          amount: -totals.total,
        });
      }
      db.notifications.unshift({
        id: newId(),
        kind: 'order',
        icon: 'check',
        title: 'Order placed',
        body: `${number} · ${totals.pieces} pieces`,
        at: minutesAgo(0),
        read: false,
        link: `/order/${order.id}`,
      });
      db.basket = {
        ...db.basket,
        lines: [],
        promoCode: null,
        express: false,
        care: [],
        slot: null,
      };
      touch();
      db.idempotency.set(key, order);
      return respond(OrderDetailSchema, order, 201);
    }),
  ),
];
