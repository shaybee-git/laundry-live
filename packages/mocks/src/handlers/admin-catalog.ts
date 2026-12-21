import {
  API_ROUTES,
  AdminCatalog,
  AdminCatalogItem,
  AdminFinance,
  AdminSettings,
  CreateCatalogItem,
  type CustomQuoteRequest,
  CustomQuoteRequest as CustomQuoteSchema,
  MarkCashDeposited,
  SendQuote,
  UpdateCatalogItem,
  UpdateSettings,
} from '@dhulai/contracts';
import { http } from 'msw';
import { riderById, initialsOf, shortName } from '../db/ops-flow';
import { karachiWeekday } from '../db/ops-seed';
import { CUSTOM_RANGES, ME } from '../db/seed';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import { rs } from '../lib/money';
import { karachiDay } from '../lib/time';
import { apiError, guard, mockUrl, readBody, requireIdempotencyKey, respond } from '../lib/http';
import { paramOf, requireAdmin } from '../lib/roles';
import { REV30 } from './admin';
import { audit } from './admin-ops';

/** Custom pieces waiting in the customer app's basket, plus the seeded requests. */
function quotes(): CustomQuoteRequest[] {
  const fromBasket = db.basket.lines.flatMap((line): CustomQuoteRequest[] => {
    const custom = line.custom;
    if (!custom || custom.status === 'DECLINED') return [];
    const range = CUSTOM_RANGES[line.service];
    return [
      {
        id: line.id,
        customerName: shortName(ME.name),
        name: custom.name,
        service: line.service,
        notes: custom.notes,
        estimate: Math.round((range.min + range.max) / 2 / 10_000) * 10_000,
        quoted: custom.status === 'QUOTE_PENDING' ? null : custom.quotedPrice,
        photoCount: 0,
      },
    ];
  });
  return [...fromBasket, ...db.ops.quotes];
}

function finance(): AdminFinance {
  const riders = db.ops.riders
    .filter(
      (rider) => rider.status === 'APPROVED' && (rider.cashHeld > 0 || rider.cashDeposited > 0),
    )
    .map((rider) => ({
      riderId: rider.id,
      name: rider.name,
      initials: initialsOf(rider.name),
      cash: rider.cashHeld || rider.cashDeposited,
      deposited: rider.cashHeld === 0,
    }));
  return {
    collectedToday: rs(186_400),
    changePercent: 9,
    netRevenue: rs(152_300),
    cashHeld: db.ops.riders.reduce((sum, rider) => sum + rider.cashHeld, 0),
    byMethod: [
      { key: 'card', percent: 44, amount: rs(82_000) },
      { key: 'wallet', percent: 18, amount: rs(33_500) },
      { key: 'mobile_wallet', percent: 12, amount: rs(22_400) },
      { key: 'cod', percent: 26, amount: rs(48_500) },
    ],
    riders,
    moneyIn: REV30.map((k) => rs(k * 1000)),
    moneyOut: REV30.map((k) => rs(Math.round(k * 620))),
    dues: {
      partnerPayouts: rs(92_600),
      riderEarnings: rs(41_800),
      walletBalances: rs(318_450),
      refundsWeek: rs(6_240),
      refundsCount: 4,
      cardFees: rs(2_870),
      cardFeePercent: 1.8,
      payoutDay: karachiDay(7 - karachiWeekday()),
    },
  };
}

export const adminCatalogHandlers = [
  http.get(
    mockUrl(API_ROUTES.adminCatalog),
    guard(({ request }) => {
      requireAdmin(request, 'catalog');
      return respond(AdminCatalog, { items: db.items, quotes: quotes() });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminCatalogItems),
    guard(async ({ request }) => {
      const admin = requireAdmin(request, 'catalog');
      const body = await readBody(request, CreateCatalogItem);
      if (db.items.some((item) => item.name.toLowerCase() === body.name.toLowerCase()))
        return apiError('CONFLICT', 'An item with this name exists.');
      const item: AdminCatalogItem = {
        id: newId(),
        name: body.name,
        category: body.category,
        icon: body.icon,
        prices: body.prices,
        visible: body.visible,
        turnaroundHours: body.turnaroundHours,
        isNew: true,
      };
      db.items.push(item);
      audit(admin, 'catalog.add', item.id, '', item.name);
      return respond(AdminCatalogItem, item, 201);
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.adminCatalogItem),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'catalog');
      const item = db.items.find((candidate) => candidate.id === paramOf(params, 'itemId'));
      if (!item) return apiError('NOT_FOUND', 'Item not found.');
      const { visible } = await readBody(request, UpdateCatalogItem);
      audit(admin, 'catalog.visibility', item.id, String(item.visible), String(visible));
      item.visible = visible;
      return respond(AdminCatalogItem, item);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminQuote),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'catalog');
      const id = paramOf(params, 'quoteId');
      const { price } = await readBody(request, SendQuote);
      const line = db.basket.lines.find((candidate) => candidate.id === id && candidate.custom);
      if (line?.custom) {
        if (line.custom.status !== 'QUOTE_PENDING') return apiError('CONFLICT', 'Already quoted.');
        // The customer's basket shows this price next time it loads.
        line.custom.status = 'QUOTED';
        line.custom.quotedPrice = price;
      } else {
        const seeded = db.ops.quotes.find((quote) => quote.id === id);
        if (!seeded) return apiError('NOT_FOUND', 'Quote request not found.');
        if (seeded.quoted !== null) return apiError('CONFLICT', 'Already quoted.');
        seeded.quoted = price;
      }
      audit(admin, 'quote.send', id, '', String(price));
      const quote = quotes().find((candidate) => candidate.id === id);
      return respond(CustomQuoteSchema, quote as CustomQuoteRequest);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminFinance),
    guard(({ request }) => {
      requireAdmin(request, 'finance');
      return respond(AdminFinance, finance());
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminCashDeposits),
    guard(async ({ request }) => {
      const admin = requireAdmin(request, 'finance');
      const key = requireIdempotencyKey(request);
      if (db.idempotency.has(key)) return respond(AdminFinance, finance());
      const { riderId } = await readBody(request, MarkCashDeposited);
      const rider = riderById(riderId);
      if (!rider) return apiError('NOT_FOUND', 'Rider not found.');
      if (rider.cashHeld === 0) return apiError('CONFLICT', 'No cash to deposit.');
      audit(admin, 'cash.deposit', rider.id, String(rider.cashHeld), '0');
      rider.cashDeposited += rider.cashHeld;
      rider.cashHeld = 0;
      db.idempotency.set(key, true);
      return respond(AdminFinance, finance());
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminSettings),
    guard(({ request }) => {
      requireAdmin(request, 'settings');
      return respond(AdminSettings, db.ops.settings);
    }),
  ),

  http.put(
    mockUrl(API_ROUTES.adminSettings),
    guard(async ({ request }) => {
      const admin = requireAdmin(request, 'settings');
      const changes = await readBody(request, UpdateSettings);
      const before = JSON.stringify(db.ops.settings);
      db.ops.settings = { ...db.ops.settings, ...changes };
      audit(admin, 'settings.update', 'settings', before, JSON.stringify(db.ops.settings));
      return respond(AdminSettings, db.ops.settings);
    }),
  ),
];
