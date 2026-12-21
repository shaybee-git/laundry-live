import { z } from 'zod';
import { GeoPoint } from '../common/transition-record';
import { DayKey, Id, Paisa } from './common';

export const PromoKind = z.enum(['percent', 'flat', 'free_delivery']);

export const Promo = z.object({
  code: z.string().max(30),
  kind: PromoKind,
  /** Big label on the coupon stub: "Rs 50", "10%", "Free". */
  headline: z.string().max(12),
  description: z.string().max(120),
  /** What it would save on the current basket (0 when not eligible). */
  savings: Paisa,
  eligible: z.boolean(),
  bestValue: z.boolean(),
});
export type Promo = z.infer<typeof Promo>;

export const SlotAvailability = z.enum(['open', 'few_left', 'popular', 'full']);
export type SlotAvailability = z.infer<typeof SlotAvailability>;

export const Slot = z.object({
  id: Id,
  /** Local Karachi times, 24 h: "09:00". */
  start: z.string().regex(/^\d{2}:\d{2}$/),
  end: z.string().regex(/^\d{2}:\d{2}$/),
  availability: SlotAvailability,
  left: z.int().min(0).max(999),
});
export type Slot = z.infer<typeof Slot>;

export const SlotDay = z.object({ day: DayKey, slots: z.array(Slot).max(12) });
export type SlotDay = z.infer<typeof SlotDay>;

export const SlotCalendar = z.object({
  days: z.array(SlotDay).max(14),
  expressFee: Paisa,
});
export type SlotCalendar = z.infer<typeof SlotCalendar>;

export const AddressKind = z.enum(['home', 'office', 'other']);

export const Address = z.object({
  id: Id,
  kind: AddressKind,
  label: z.string().max(40),
  street: z.string().max(120),
  area: z.string().max(60),
  city: z.string().max(40),
  postcode: z.string().max(10),
  house: z.string().max(60),
  riderNote: z.string().max(200),
  location: GeoPoint,
});
export type Address = z.infer<typeof Address>;

export const SaveAddress = z.strictObject({
  kind: AddressKind,
  label: z.string().trim().min(1).max(40),
  house: z.string().trim().max(60),
  riderNote: z.string().trim().max(200),
  location: GeoPoint,
});
export type SaveAddress = z.infer<typeof SaveAddress>;

/** Reverse geocode of the map centre, plus whether we serve it. */
export const PlaceLookup = z.object({
  street: z.string().max(120),
  area: z.string().max(60),
  city: z.string().max(40),
  postcode: z.string().max(10),
  served: z.boolean(),
  zone: z.string().max(40).nullable(),
});
export type PlaceLookup = z.infer<typeof PlaceLookup>;

export const PlaceSuggestion = z.object({
  id: Id,
  title: z.string().max(120),
  subtitle: z.string().max(120),
  location: GeoPoint,
});
export type PlaceSuggestion = z.infer<typeof PlaceSuggestion>;

export const PaymentKind = z.enum([
  'card',
  'wallet',
  'jazzcash',
  'easypaisa',
  'apple_pay',
  'google_pay',
  'cod',
]);
export type PaymentKind = z.infer<typeof PaymentKind>;

export const PaymentMethod = z.object({
  id: Id,
  kind: PaymentKind,
  label: z.string().max(60),
  detail: z.string().max(80),
  /** Card brand for the badge, e.g. "VISA". */
  brand: z.string().max(12).nullable(),
  /** Wallet types that still need linking before use. */
  needsLinking: z.boolean(),
});
export type PaymentMethod = z.infer<typeof PaymentMethod>;

/** Card details never reach Dhulai: the gateway SDK returns a token. */
export const SaveCardToken = z.strictObject({
  gatewayToken: z.string().min(8).max(200),
  save: z.boolean(),
});

export const Checkout = z.strictObject({ paymentMethodId: Id });
export type Checkout = z.infer<typeof Checkout>;
