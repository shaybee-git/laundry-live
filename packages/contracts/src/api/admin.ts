import { z } from 'zod';
import { CatalogItem, ItemCategory, ServiceKey } from './catalog';
import { Id, Instant, OrderNumber, Paisa, TimeWindow } from './common';
import { Zone } from './partner';

/* ---------- auth (email + one-time code, invite-only: docs/DECISIONS.md O3–O5) ---------- */

export const AdminEmail = z.email().max(120);

export const AdminRequestOtp = z.strictObject({ email: AdminEmail });
export type AdminRequestOtp = z.infer<typeof AdminRequestOtp>;

export const AdminVerifyOtp = z.strictObject({
  email: AdminEmail,
  code: z.string().regex(/^\d{6}$/),
});
export type AdminVerifyOtp = z.infer<typeof AdminVerifyOtp>;

export const AdminRole = z.enum(['main_admin', 'sub_admin']);
export type AdminRole = z.infer<typeof AdminRole>;

/** Sub-admin permissions are picked one by one (O6). */
export const AdminPermission = z.enum([
  'orders',
  'dispatch',
  'riders',
  'catalog',
  'finance',
  'settings',
  'insights',
  // Admin web pages (O6 lists customers and promos as their own rights).
  'customers',
  'promotions',
  'partners',
]);
export type AdminPermission = z.infer<typeof AdminPermission>;

export const AdminSession = z.object({ adminId: Id });
export type AdminSession = z.infer<typeof AdminSession>;

export const AdminMe = z.object({
  id: Id,
  name: z.string().max(60),
  email: AdminEmail,
  role: AdminRole,
  permissions: z.array(AdminPermission).max(AdminPermission.options.length),
});
export type AdminMe = z.infer<typeof AdminMe>;

/* ---------- today ---------- */

export const AttentionKind = z.enum(['unassigned', 'late', 'payment_failed']);
export type AttentionKind = z.infer<typeof AttentionKind>;

export const AdminDashboard = z.object({
  revenueToday: Paisa,
  revenueChangePercent: z.int().min(-100).max(1000),
  orders: z.int().min(0),
  onTimePercent: z.number().min(0).max(100),
  ridersLive: z.int().min(0),
  ridersTotal: z.int().min(0),
  attention: z
    .array(
      z.object({
        kind: AttentionKind,
        count: z.int().min(0),
        /** Order numbers or areas the row names, e.g. the oldest unassigned order. */
        refs: z.array(z.string().max(40)).max(5),
      }),
    )
    .max(10),
  pipeline: z.object({
    pickup: z.int().min(0),
    facility: z.int().min(0),
    ready: z.int().min(0),
    out: z.int().min(0),
  }),
  applicationsWaiting: z.int().min(0),
});
export type AdminDashboard = z.infer<typeof AdminDashboard>;

/* ---------- insights ---------- */

export const InsightsRange = z.enum(['7', '30']);
export type InsightsRange = z.infer<typeof InsightsRange>;

export const AdminInsights = z.object({
  range: InsightsRange,
  revenue: Paisa,
  revenueChangePercent: z.int().min(-100).max(1000),
  /** Daily revenue, oldest first. */
  revenueSeries: z.array(Paisa).max(31),
  /** Orders per hour, 8 am to 7 pm. */
  ordersByHour: z.array(z.int().min(0)).length(12),
  peakHours: z.string().max(20),
  totalOrders: z.int().min(0),
  serviceMix: z.array(
    z.object({ key: z.enum([...ServiceKey.options, 'express']), percent: z.int() }),
  ),
  topAreas: z
    .array(z.object({ area: z.string().max(40), percent: z.int(), revenue: Paisa }))
    .max(10),
  funnel: z.array(
    z.object({ step: z.enum(['opens', 'basket', 'checkout', 'paid']), count: z.int().min(0) }),
  ),
  kpis: z.object({
    repeatPercent: z.int(),
    repeatDelta: z.int(),
    avgOrderValue: Paisa,
    avgOrderValueDelta: z.int(),
    turnaroundHours: z.int(),
    turnaroundDelta: z.int(),
    rating: z.number(),
    ratingDelta: z.number(),
  }),
});
export type AdminInsights = z.infer<typeof AdminInsights>;

/* ---------- orders and dispatch ---------- */

export const AdminOrderFilter = z.enum(['unassigned', 'late', 'pickup', 'out']);
export type AdminOrderFilter = z.infer<typeof AdminOrderFilter>;

export const AdminOrderRow = z.object({
  id: Id,
  number: OrderNumber,
  customerName: z.string().max(60),
  area: z.string().max(60),
  pieces: z.int().min(0),
  window: TimeWindow,
  total: Paisa,
  paymentLabel: z.string().max(40),
  filter: AdminOrderFilter.nullable(),
  lateMinutes: z.int().min(0).nullable(),
  /** Minutes until the rider arrives, for orders out for delivery. */
  etaMinutes: z.int().min(0).nullable(),
  riderName: z.string().max(60).nullable(),
});
export type AdminOrderRow = z.infer<typeof AdminOrderRow>;

export const AdminOrderList = z.object({
  counts: z.record(AdminOrderFilter, z.int().min(0)),
  items: z.array(AdminOrderRow).max(100),
});
export type AdminOrderList = z.infer<typeof AdminOrderList>;

export const AdminOrderQuery = z.strictObject({ filter: AdminOrderFilter });

export const DispatchCandidate = z.object({
  riderId: Id,
  name: z.string().max(60),
  initials: z.string().max(3),
  distanceKm: z.number().min(0).max(100),
  load: z.enum(['free', 'queued', 'at_facility']),
  queued: z.int().min(0),
  rating: z.number().min(0).max(5),
  /** Position on the stylised dispatch map, 0–1. */
  point: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
});
export type DispatchCandidate = z.infer<typeof DispatchCandidate>;

export const Dispatch = z.object({
  order: AdminOrderRow,
  ridersLive: z.int().min(0),
  orderPoint: z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)]),
  candidates: z.array(DispatchCandidate).max(20),
});
export type Dispatch = z.infer<typeof Dispatch>;

export const AssignRider = z.strictObject({ riderId: Id });

export const AutoAssignResult = z.object({ assigned: z.int().min(0) });
export type AutoAssignResult = z.infer<typeof AutoAssignResult>;

/* ---------- riders and approvals ---------- */

export const AdminRiderTab = z.enum(['applications', 'active', 'banned']);
export type AdminRiderTab = z.infer<typeof AdminRiderTab>;

export const AdminRiderStatus = z.enum(['pending', 'active', 'banned', 'declined']);
export type AdminRiderStatus = z.infer<typeof AdminRiderStatus>;

export const AdminRiderRow = z.object({
  id: Id,
  name: z.string().max(60),
  initials: z.string().max(3),
  zone: Zone.nullable(),
  status: AdminRiderStatus,
  submittedAt: Instant.nullable(),
  rating: z.number().min(0).max(5).nullable(),
  trips: z.int().min(0),
  cashHeld: Paisa,
  reason: z.string().max(200).nullable(),
});
export type AdminRiderRow = z.infer<typeof AdminRiderRow>;

export const AdminRiderList = z.object({
  pendingCount: z.int().min(0),
  items: z.array(AdminRiderRow).max(200),
});
export type AdminRiderList = z.infer<typeof AdminRiderList>;

export const AdminRiderDetail = AdminRiderRow.extend({
  /** Masked: `0301 •••• 112`. */
  phoneMasked: z.string().max(20),
  /** Masked: `35202-*****67-1` (CLAUDE.md §0.2). */
  cnicMasked: z.string().max(20),
  faceMatchPercent: z.int().min(0).max(100).nullable(),
  cnicCheck: z.enum(['valid', 'pending', 'failed']),
  backgroundCheck: z.enum(['clear', 'pending', 'flagged']),
  vehicle: z.string().max(60),
  payoutLabel: z.string().max(40),
  /** Photos are seen through short-lived signed URLs from Phase 8. */
  documents: z.object({ selfie: z.boolean(), cnicFront: z.boolean(), cnicBack: z.boolean() }),
});
export type AdminRiderDetail = z.infer<typeof AdminRiderDetail>;

export const RiderDecision = z
  .strictObject({
    action: z.enum(['approve', 'decline', 'ban', 'restore']),
    reason: z.string().trim().max(200).optional(),
  })
  .refine((d) => (d.action !== 'decline' && d.action !== 'ban') || (d.reason?.length ?? 0) >= 3, {
    message: 'A reason is required to decline or ban.',
    path: ['reason'],
  });
export type RiderDecision = z.infer<typeof RiderDecision>;

/* ---------- catalog and quotes ---------- */

export const Turnaround = z.union([z.literal(24), z.literal(48), z.literal(72)]);

export const AdminCatalogItem = CatalogItem.extend({
  visible: z.boolean(),
  turnaroundHours: Turnaround,
  isNew: z.boolean(),
});
export type AdminCatalogItem = z.infer<typeof AdminCatalogItem>;

export const CustomQuoteRequest = z.object({
  id: Id,
  customerName: z.string().max(40),
  name: z.string().max(80),
  service: ServiceKey,
  notes: z.string().max(500),
  estimate: Paisa,
  quoted: Paisa.nullable(),
  photoCount: z.int().min(0).max(6),
});
export type CustomQuoteRequest = z.infer<typeof CustomQuoteRequest>;

export const AdminCatalog = z.object({
  items: z.array(AdminCatalogItem).max(500),
  quotes: z.array(CustomQuoteRequest).max(200),
});
export type AdminCatalog = z.infer<typeof AdminCatalog>;

export const CATALOG_ICONS = [
  'shirt',
  'pants',
  'kurta',
  'suit',
  'bed',
  'towel',
  'layers',
  'leaf',
  'sparkle',
  'box',
] as const;

export const CreateCatalogItem = z
  .strictObject({
    name: z.string().trim().min(2).max(80),
    category: ItemCategory,
    icon: z.enum(CATALOG_ICONS),
    photoUploadId: z.string().min(10).max(40).nullable(),
    /** Price per piece; a missing service is not offered. */
    prices: z.partialRecord(ServiceKey, Paisa.min(100).max(10_000_000)),
    turnaroundHours: Turnaround,
    visible: z.boolean(),
  })
  .refine((item) => Object.keys(item.prices).length > 0, {
    message: 'Offer at least one service.',
    path: ['prices'],
  });
export type CreateCatalogItem = z.infer<typeof CreateCatalogItem>;

export const UpdateCatalogItem = z.strictObject({ visible: z.boolean() });

export const SendQuote = z.strictObject({ price: Paisa.min(100).max(10_000_000) });

/* ---------- finance ---------- */

export const AdminFinance = z.object({
  collectedToday: Paisa,
  changePercent: z.int().min(-100).max(1000),
  netRevenue: Paisa,
  cashHeld: Paisa,
  byMethod: z.array(
    z.object({
      key: z.enum(['card', 'wallet', 'mobile_wallet', 'cod']),
      percent: z.int().min(0).max(100),
      amount: Paisa,
    }),
  ),
  riders: z
    .array(
      z.object({
        riderId: Id,
        name: z.string().max(60),
        initials: z.string().max(3),
        cash: Paisa,
        deposited: z.boolean(),
      }),
    )
    .max(200),
  moneyIn: z.array(Paisa).max(31),
  moneyOut: z.array(Paisa).max(31),
  dues: z.object({
    partnerPayouts: Paisa,
    riderEarnings: Paisa,
    walletBalances: Paisa,
    refundsWeek: Paisa,
    refundsCount: z.int().min(0),
    cardFees: Paisa,
    cardFeePercent: z.number().min(0).max(100),
    payoutDay: z.string().max(10),
  }),
});
export type AdminFinance = z.infer<typeof AdminFinance>;

export const MarkCashDeposited = z.strictObject({ riderId: Id });

/* ---------- settings ---------- */

export const AdminSettings = z.object({
  freeDeliveryFrom: Paisa,
  deliveryFee: Paisa,
  expressFee: Paisa,
  commissionPercent: z.int().min(0).max(50),
  cancellationFee: Paisa,
  damageClaimHours: z.int().min(1).max(168),
});
export type AdminSettings = z.infer<typeof AdminSettings>;

export const UpdateSettings = z.strictObject(AdminSettings.partial().shape);
export type UpdateSettings = z.infer<typeof UpdateSettings>;
