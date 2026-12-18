import type {
  BasketTotals,
  OrderStatus,
  Promo,
  ServiceKey,
  SlotAvailability,
  SlotCalendar,
  TimeWindow,
} from '@dhulai/contracts';
import { seedId } from '../lib/ids';
import { addHours, karachiDay, karachiInstant } from '../lib/time';
import {
  DELIVERY_FEE,
  EXPRESS_FEE,
  EXPRESS_HOURS,
  FLAT50,
  FREE_DELIVERY_FROM,
  PROMOS,
  SAVE10,
  SERVICES,
} from './seed';

/**
 * The pricing rules of master prompt §5.5, as the server will run them.
 * The apps never compute money; they show what these functions return.
 */

export interface PricedLine {
  service: ServiceKey;
  quantity: number;
  /** Null while a custom piece has no accepted price. */
  lineTotal: number | null;
}

export interface PricingInput {
  lines: readonly PricedLine[];
  promoCode: string | null;
  express: boolean;
  useCredit: boolean;
  availableCredit: number;
}

export function promoDiscount(code: string | null, subtotal: number): number {
  if (code === 'FLAT50') return Math.min(FLAT50, subtotal);
  if (code === 'SAVE10') return Math.min(SAVE10.cap, Math.round((subtotal * SAVE10.percent) / 100));
  return 0;
}

export function priceBasket(input: PricingInput): BasketTotals {
  const pieces = input.lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = input.lines.reduce((sum, line) => sum + (line.lineTotal ?? 0), 0);
  const freeDelivery = input.promoCode === 'FIRSTFREE';
  const deliveryFee =
    subtotal === 0 || subtotal >= FREE_DELIVERY_FROM || freeDelivery ? 0 : DELIVERY_FEE;
  const expressFee = input.express && pieces > 0 ? EXPRESS_FEE : 0;
  const discount = promoDiscount(input.promoCode, subtotal);
  const beforeCredit = subtotal + deliveryFee + expressFee - discount;
  const credit = input.useCredit ? Math.min(input.availableCredit, Math.max(0, beforeCredit)) : 0;
  return {
    pieces,
    subtotal,
    deliveryFee,
    expressFee,
    discount,
    credit,
    total: Math.max(0, beforeCredit - credit),
  };
}

/** Every promo, with what it would save on this basket. Best eligible one first. */
export function promosFor(subtotal: number, hasOrdered: boolean): Promo[] {
  const priced = PROMOS.map((promo) => {
    const eligible = !(promo.firstOrderOnly && hasOrdered);
    const savings = !eligible
      ? 0
      : promo.kind === 'free_delivery'
        ? subtotal > 0 && subtotal < FREE_DELIVERY_FROM
          ? DELIVERY_FEE
          : 0
        : promoDiscount(promo.code, subtotal);
    return { ...promo, eligible, savings, bestValue: false };
  });
  const best = priced
    .filter((promo) => promo.eligible)
    .reduce<(typeof priced)[number] | null>(
      (top, promo) => (!top || promo.savings > top.savings ? promo : top),
      null,
    );
  return priced
    .map(({ firstOrderOnly: _ignored, ...promo }) => ({
      ...promo,
      bestValue: promo.code === best?.code,
    }))
    .sort((a, b) => Number(b.bestValue) - Number(a.bestValue));
}

/** Delivery window: pickup plus the longest turnaround in the basket, same hours. */
export function deliveryWindow(
  pickup: TimeWindow,
  services: readonly ServiceKey[],
  express: boolean,
): TimeWindow {
  const longest = express
    ? EXPRESS_HOURS
    : Math.max(
        24,
        ...services.map(
          (key) => SERVICES.find((service) => service.key === key)?.turnaroundHours ?? 48,
        ),
      );
  const days = Math.ceil(longest / 24) * 24;
  return { start: addHours(pickup.start, days), end: addHours(pickup.end, days) };
}

const SLOT_TIMES = [
  ['09:00', '11:00'],
  ['11:00', '13:00'],
  ['14:00', '16:00'],
  ['16:00', '18:00'],
  ['18:00', '20:00'],
  ['20:00', '22:00'],
] as const;

/** Sample capacity: the first slot today is full, 11–1 has two left, 6–8 is popular. */
function availability(
  dayIndex: number,
  slotIndex: number,
): { availability: SlotAvailability; left: number } {
  if (dayIndex === 0 && slotIndex === 0) return { availability: 'full', left: 0 };
  if (dayIndex === 0 && slotIndex === 1) return { availability: 'few_left', left: 2 };
  if (slotIndex === 4) return { availability: 'popular', left: 6 };
  return { availability: 'open', left: 12 };
}

export const slotId = (day: string, start: string): string => seedId(`slot-${day}-${start}`);

/** Six bookable days from today (Karachi). Slots starting within the hour are hidden. */
export function slotCalendar(now = Date.now()): SlotCalendar {
  const cutoff = now + 60 * 60 * 1000;
  const days = [];
  for (let offset = 0; days.length < 6 && offset < 8; offset += 1) {
    const day = karachiDay(offset, now);
    const slots = SLOT_TIMES.map(([start, end], index) => ({
      id: slotId(day, start),
      start,
      end,
      ...availability(days.length, index),
    })).filter((slot) => Date.parse(karachiInstant(day, slot.start)) > cutoff);
    if (slots.length > 0) days.push({ day, slots });
  }
  return { days, expressFee: EXPRESS_FEE };
}

/** Finds a slot by ID in the current calendar and returns its window. */
export function slotWindow(day: string, id: string, now = Date.now()): TimeWindow | null {
  const slot = slotCalendar(now)
    .days.find((d) => d.day === day)
    ?.slots.find((s) => s.id === id);
  if (!slot || slot.availability === 'full') return null;
  return { start: karachiInstant(day, slot.start), end: karachiInstant(day, slot.end) };
}

/** Rough share of the journey done, for the order list's progress bar. */
export const STATUS_PROGRESS: Readonly<Record<OrderStatus, number>> = {
  DRAFT: 0,
  PLACED: 0.08,
  RIDER_ASSIGNED: 0.14,
  PICKUP_EN_ROUTE: 0.2,
  PICKED_UP: 0.3,
  AT_LAUNDRY: 0.4,
  WASHING: 0.5,
  PRESSING: 0.6,
  READY: 0.7,
  COLLECT_EN_ROUTE: 0.75,
  OUT_FOR_DELIVERY: 0.8,
  DELIVERED: 1,
  CANCELLED: 0,
  PICKUP_FAILED: 0,
  DELIVERY_FAILED: 0,
  ON_HOLD: 0,
  REFUNDED: 0,
};
