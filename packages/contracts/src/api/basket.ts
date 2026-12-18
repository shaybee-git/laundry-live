import { z } from 'zod';
import { QuoteStatus } from '../custom-items/quote-status';
import { CatalogItem, Fabric, PriceRange, ServiceKey } from './catalog';
import { DayKey, Id, Instant, Paisa, TimeWindow } from './common';

export const CareChip = z.enum(['fragrance_free', 'hang_shirts', 'light_starch', 'eco_wash']);
export type CareChip = z.infer<typeof CareChip>;

export const BasketLine = z.object({
  id: Id,
  service: ServiceKey,
  quantity: z.int().min(1).max(99),
  /** Catalog line: the item. Custom line: null. */
  itemId: CatalogItem.shape.id.nullable(),
  name: z.string().max(80),
  /** Null while a custom piece waits for its quote. */
  unitPrice: Paisa.nullable(),
  lineTotal: Paisa.nullable(),
  custom: z
    .object({
      status: QuoteStatus,
      fabric: Fabric,
      typicalRange: PriceRange,
    })
    .nullable(),
});
export type BasketLine = z.infer<typeof BasketLine>;

/** Every figure is computed by the server; the app only displays it. */
export const BasketTotals = z.object({
  pieces: z.int().min(0),
  subtotal: Paisa,
  deliveryFee: Paisa,
  expressFee: Paisa,
  discount: Paisa,
  credit: Paisa,
  total: Paisa,
});
export type BasketTotals = z.infer<typeof BasketTotals>;

export const Basket = z.object({
  lines: z.array(BasketLine).max(100),
  promoCode: z.string().max(30).nullable(),
  express: z.boolean(),
  care: z.array(CareChip).max(CareChip.options.length),
  addressId: Id.nullable(),
  pickup: TimeWindow.nullable(),
  /** Pickup day plus the longest turnaround in the basket (express: 24 h). */
  delivery: TimeWindow.nullable(),
  useCredit: z.boolean(),
  availableCredit: Paisa,
  totals: BasketTotals,
  /** True while a custom piece still needs a quote; checkout is blocked. */
  awaitingQuote: z.boolean(),
  updatedAt: Instant,
});
export type Basket = z.infer<typeof Basket>;

/** Set one catalog line's quantity (0 removes it). */
export const SetBasketItem = z.strictObject({
  itemId: Id,
  service: ServiceKey,
  quantity: z.int().min(0).max(99),
});
export type SetBasketItem = z.infer<typeof SetBasketItem>;

export const SetLineQuantity = z.strictObject({ quantity: z.int().min(0).max(99) });

export const UpdateBasket = z.strictObject({
  promoCode: z.string().trim().toUpperCase().max(30).nullable().optional(),
  express: z.boolean().optional(),
  care: z.array(CareChip).max(CareChip.options.length).optional(),
  addressId: Id.optional(),
  slot: z.strictObject({ day: DayKey, slotId: Id }).optional(),
  useCredit: z.boolean().optional(),
});
export type UpdateBasket = z.infer<typeof UpdateBasket>;

/** Accept or decline the admin's quote for a custom piece. */
export const RespondToQuote = z.strictObject({ accept: z.boolean() });
export type RespondToQuote = z.infer<typeof RespondToQuote>;
