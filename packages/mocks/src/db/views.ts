import type {
  Basket,
  BasketLine,
  ChatThread,
  OrderDetail,
  OrderSummary,
  Tracking,
} from '@dhulai/contracts';
import { deliveryWindow, priceBasket, slotWindow } from './pricing';
import {
  CUSTOM_RANGES,
  RIDER,
  RIDER_REPLIES,
  TRACK_DURATION_MS,
  TRACK_ROUTE,
  TRACK_START_ETA,
} from './seed';
import { type StoredLine, behaviour, db } from './store';

/** The simulated admin quotes custom pieces at the middle of the typical range. */
function settleQuotes(now: number): void {
  for (const line of db.basket.lines) {
    const custom = line.custom;
    if (behaviour.autoQuote && custom?.status === 'QUOTE_PENDING' && now >= custom.quoteAt) {
      const range = CUSTOM_RANGES[line.service];
      custom.status = 'QUOTED';
      custom.quotedPrice = Math.round((range.min + range.max) / 2 / 10_000) * 10_000;
    }
  }
}

function lineView(line: StoredLine): BasketLine {
  if (line.custom) {
    const quoted = line.custom.status === 'ACCEPTED' || line.custom.status === 'QUOTED';
    const unit = quoted ? line.custom.quotedPrice : null;
    return {
      id: line.id,
      service: line.service,
      quantity: line.quantity,
      itemId: null,
      name: line.custom.name,
      unitPrice: unit,
      lineTotal: unit === null ? null : unit * line.quantity,
      custom: {
        status: line.custom.status,
        fabric: line.custom.fabric,
        typicalRange: CUSTOM_RANGES[line.service],
      },
    };
  }
  const item = db.items.find((candidate) => candidate.id === line.itemId);
  const unit = item?.prices[line.service] ?? 0;
  return {
    id: line.id,
    service: line.service,
    quantity: line.quantity,
    itemId: line.itemId,
    name: item?.name ?? 'Item',
    unitPrice: unit,
    lineTotal: unit * line.quantity,
    custom: null,
  };
}

export function basketView(now = Date.now()): Basket {
  settleQuotes(now);
  const lines = db.basket.lines.map(lineView);
  // A quoted price only counts once the customer accepts it.
  const priced = lines.map((line) => ({
    service: line.service,
    quantity: line.quantity,
    lineTotal: line.custom && line.custom.status !== 'ACCEPTED' ? null : line.lineTotal,
  }));
  const pickup = db.basket.slot ? slotWindow(db.basket.slot.day, db.basket.slot.slotId, now) : null;
  const services = [...new Set(lines.map((line) => line.service))];
  return {
    lines,
    promoCode: db.basket.promoCode,
    express: db.basket.express,
    care: db.basket.care,
    addressId: db.basket.addressId,
    pickup,
    delivery:
      pickup && services.length ? deliveryWindow(pickup, services, db.basket.express) : null,
    useCredit: db.basket.useCredit,
    availableCredit: db.wallet.referralCredit,
    totals: priceBasket({
      lines: priced,
      promoCode: db.basket.promoCode,
      express: db.basket.express,
      useCredit: db.basket.useCredit,
      availableCredit: db.wallet.referralCredit,
    }),
    awaitingQuote: lines.some((line) => line.custom && line.custom.status !== 'ACCEPTED'),
    updatedAt: db.basket.updatedAt,
  };
}

/** Rider progress along the route; starts the first time the order is tracked. */
export function trackingProgress(orderId: string, now = Date.now()): number {
  let started = db.trackingStartedAt.get(orderId);
  if (started === undefined) {
    started = now;
    db.trackingStartedAt.set(orderId, started);
  }
  return Math.min(1, (now - started) / TRACK_DURATION_MS);
}

export const etaFor = (progress: number): number =>
  progress >= 1 ? 0 : Math.max(1, Math.ceil(TRACK_START_ETA * (1 - progress)));

export function summaryOf(order: OrderDetail, now = Date.now()): OrderSummary {
  const tracked = order.status === 'OUT_FOR_DELIVERY' && db.trackingStartedAt.has(order.id);
  const {
    lines: _l,
    events: _e,
    bill: _b,
    payment: _p,
    address: _a,
    rider: _r,
    deliveryCode: _d,
    canCancel: _c,
    canReschedule: _s,
    ...summary
  } = order;
  return tracked ? { ...summary, etaMinutes: etaFor(trackingProgress(order.id, now)) } : summary;
}

export function detailOf(order: OrderDetail, now = Date.now()): OrderDetail {
  return { ...order, ...summaryOf(order, now) };
}

export function trackingOf(order: OrderDetail, now = Date.now()): Tracking {
  const progress = trackingProgress(order.id, now);
  return {
    orderId: order.id,
    number: order.number,
    status: order.status,
    etaMinutes: etaFor(progress),
    route: TRACK_ROUTE.map(([x, y]) => [x, y]),
    progress,
    rider: order.rider ?? RIDER,
    deliveryCode: order.deliveryCode ?? '0000',
  };
}

export function chatOf(orderId: string, now = Date.now()): ChatThread {
  const chat = db.chats.get(orderId) ?? { messages: [], replyIndex: 0, pending: null };
  db.chats.set(orderId, chat);
  if (chat.pending && now >= chat.pending.replyAt) {
    chat.messages.push({
      id: `${orderId.slice(0, 10)}R${chat.messages.length.toString().padStart(15, '0')}`,
      from: 'rider',
      text: chat.pending.text,
      at: new Date(chat.pending.replyAt).toISOString(),
      read: false,
    });
    for (const message of chat.messages) if (message.from === 'me') message.read = true;
    chat.pending = null;
  }
  const order = db.orders.find((candidate) => candidate.id === orderId);
  const progress = order?.status === 'OUT_FOR_DELIVERY' ? trackingProgress(orderId, now) : null;
  return {
    orderId,
    rider: { name: RIDER.name, initials: RIDER.initials },
    etaMinutes: progress === null ? null : etaFor(progress),
    messages: chat.messages,
    typing: Boolean(chat.pending && now >= chat.pending.typingAt),
  };
}

export function queueRiderReply(orderId: string, now = Date.now()): void {
  const chat = db.chats.get(orderId);
  if (!chat || chat.pending) return;
  const text = RIDER_REPLIES[chat.replyIndex % RIDER_REPLIES.length] ?? RIDER_REPLIES[0];
  chat.replyIndex += 1;
  chat.pending = { typingAt: now + 900, replyAt: now + 2600, text };
}
