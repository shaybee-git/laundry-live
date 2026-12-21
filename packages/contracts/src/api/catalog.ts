import { z } from 'zod';
import { Id, Paisa } from './common';

export const ServiceKey = z.enum(['laundry', 'dry_cleaning', 'ironing']);
export type ServiceKey = z.infer<typeof ServiceKey>;

export const ItemCategory = z.enum(['men', 'women', 'household']);
export type ItemCategory = z.infer<typeof ItemCategory>;

export const Service = z.object({
  key: ServiceKey,
  name: z.string().max(60),
  /** Long name shown as the screen title, e.g. "Wash & Fold". */
  title: z.string().max(60),
  turnaroundHours: z.int().min(1).max(240),
  /** Icon name from the Dhulai icon set. */
  icon: z.string().max(40),
});
export type Service = z.infer<typeof Service>;

export const CatalogItem = z.object({
  id: Id,
  name: z.string().max(80),
  category: ItemCategory,
  icon: z.string().max(40),
  /** Price per piece for each service the item can have; missing = not offered. */
  prices: z.partialRecord(ServiceKey, Paisa),
});
export type CatalogItem = z.infer<typeof CatalogItem>;

export const Catalog = z.object({
  services: z.array(Service).max(10),
  items: z.array(CatalogItem).max(500),
  /** Subtotal at which pickup and delivery become free. */
  freeDeliveryFrom: Paisa,
});
export type Catalog = z.infer<typeof Catalog>;

export const Fabric = z.enum(['cotton', 'silk', 'zari', 'wool', 'leather', 'other']);
export type Fabric = z.infer<typeof Fabric>;

/** "Can't find your item?" – a piece the admin prices by hand. */
export const CreateCustomPiece = z.strictObject({
  name: z.string().trim().min(2).max(80),
  service: ServiceKey,
  fabric: Fabric,
  quantity: z.int().min(1).max(20),
  notes: z.string().trim().max(500),
  /** Photos are uploaded through signed URLs (Phase 8); here, only how many. */
  photoCount: z.int().min(0).max(6),
});
export type CreateCustomPiece = z.infer<typeof CreateCustomPiece>;

/** Typical price range shown before the admin quotes. */
export const PriceRange = z.object({ min: Paisa, max: Paisa });
export type PriceRange = z.infer<typeof PriceRange>;
