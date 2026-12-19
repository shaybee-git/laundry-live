import { z } from 'zod';
import { AdminEmail, AdminPermission, AdminRole } from './admin';
import { ServiceKey } from './catalog';
import { PromoKind } from './checkout';
import { DayKey, Id, Instant, Paisa, SignedPaisa } from './common';

/*
 * Admin web pages that the Admin app does not have (master prompt §5.3):
 * customers, promotions, laundry partners, the ledger and the audit log.
 */

/* ---------- customers ---------- */

export const CustomerSegment = z.enum(['new', 'loyal', 'high_value', 'at_risk']);
export type CustomerSegment = z.infer<typeof CustomerSegment>;

export const AdminCustomerRow = z.object({
  id: Id,
  name: z.string().max(60),
  /** Masked: `0300 •••• 567` (CLAUDE.md §0.2). */
  phoneMasked: z.string().max(20),
  area: z.string().max(60),
  orders: z.int().min(0),
  spent: Paisa,
  walletBalance: Paisa,
  lastOrderAt: Instant.nullable(),
  segment: CustomerSegment,
  blocked: z.boolean(),
});
export type AdminCustomerRow = z.infer<typeof AdminCustomerRow>;

export const AdminCustomerList = z.object({
  counts: z.record(CustomerSegment, z.int().min(0)),
  items: z.array(AdminCustomerRow).max(500),
});
export type AdminCustomerList = z.infer<typeof AdminCustomerList>;

export const BlockCustomer = z.strictObject({
  blocked: z.boolean(),
  reason: z.string().trim().max(200).optional(),
});
export type BlockCustomer = z.infer<typeof BlockCustomer>;

/* ---------- promotions ---------- */

export const AdminPromotion = z.object({
  id: Id,
  code: z.string().max(20),
  kind: PromoKind,
  /** Percent off for `percent`, paisa off for `flat`, 0 for `free_delivery`. */
  value: z.int().min(0).max(100_000_000),
  maxDiscount: Paisa.nullable(),
  minOrder: Paisa,
  validUntil: DayKey,
  usageLimit: z.int().min(1).max(1_000_000).nullable(),
  used: z.int().min(0),
  firstOrderOnly: z.boolean(),
  services: z.array(ServiceKey).min(1).max(ServiceKey.options.length),
  active: z.boolean(),
});
export type AdminPromotion = z.infer<typeof AdminPromotion>;

export const AdminPromotionList = z.object({ items: z.array(AdminPromotion).max(200) });
export type AdminPromotionList = z.infer<typeof AdminPromotionList>;

export const CreatePromotion = z
  .strictObject({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9]{4,20}$/, 'Use 4–20 letters or numbers.'),
    kind: PromoKind,
    value: z.int().min(0).max(100_000_000),
    maxDiscount: Paisa.min(100).nullable(),
    minOrder: Paisa,
    validUntil: DayKey,
    usageLimit: z.int().min(1).max(1_000_000).nullable(),
    firstOrderOnly: z.boolean(),
    services: z.array(ServiceKey).min(1).max(ServiceKey.options.length),
  })
  .refine((p) => p.kind !== 'percent' || (p.value >= 1 && p.value <= 90), {
    message: 'Percent off must be 1–90.',
    path: ['value'],
  })
  .refine((p) => p.kind !== 'flat' || p.value >= 100, {
    message: 'Flat discount must be at least Rs 1.',
    path: ['value'],
  });
export type CreatePromotion = z.infer<typeof CreatePromotion>;

export const UpdatePromotion = z.strictObject({ active: z.boolean() });

/* ---------- laundry partners ---------- */

export const AdminPartnerRow = z.object({
  id: Id,
  shopName: z.string().max(60),
  area: z.string().max(60),
  staff: z.int().min(0),
  /** Pieces a day the shop can take. */
  capacity: z.int().min(0),
  inShop: z.int().min(0),
  ready: z.int().min(0),
  onTimePercent: z.int().min(0).max(100),
  rating: z.number().min(0).max(5),
  earnedToday: Paisa,
  payoutDue: Paisa,
  payoutLabel: z.string().max(40),
});
export type AdminPartnerRow = z.infer<typeof AdminPartnerRow>;

export const AdminPartnerList = z.object({ items: z.array(AdminPartnerRow).max(200) });
export type AdminPartnerList = z.infer<typeof AdminPartnerList>;

/* ---------- ledger ---------- */

export const LedgerType = z.enum([
  'order_payment',
  'refund',
  'wallet_topup',
  'partner_payout',
  'cash_deposit',
]);
export type LedgerType = z.infer<typeof LedgerType>;

export const AdminLedgerEntry = z.object({
  id: Id,
  at: Instant,
  type: LedgerType,
  /** Order number, customer or partner the money belongs to. */
  reference: z.string().max(60),
  method: z.string().max(40),
  /** Money in is positive, money out negative. */
  amount: SignedPaisa,
});
export type AdminLedgerEntry = z.infer<typeof AdminLedgerEntry>;

export const AdminLedger = z.object({ items: z.array(AdminLedgerEntry).max(500) });
export type AdminLedger = z.infer<typeof AdminLedger>;

/* ---------- audit log ---------- */

export const AdminAuditEntry = z.object({
  id: Id,
  adminName: z.string().max(60),
  action: z.string().max(60),
  target: z.string().max(60),
  before: z.string().max(200),
  after: z.string().max(200),
  at: Instant,
});
export type AdminAuditEntry = z.infer<typeof AdminAuditEntry>;

export const AdminAuditLog = z.object({ items: z.array(AdminAuditEntry).max(500) });
export type AdminAuditLog = z.infer<typeof AdminAuditLog>;

/* ---------- admin users (invite-only, at most 2 main admins: O4–O6) ---------- */

export const AdminUser = z.object({
  id: Id,
  name: z.string().max(60),
  email: AdminEmail,
  role: AdminRole,
  permissions: z.array(AdminPermission).max(AdminPermission.options.length),
  /** Null until they first sign in. */
  lastSignInAt: Instant.nullable(),
});
export type AdminUser = z.infer<typeof AdminUser>;

export const AdminUserList = z.object({
  items: z.array(AdminUser).max(100),
  mainAdminLimit: z.int().min(1),
});
export type AdminUserList = z.infer<typeof AdminUserList>;

export const InviteAdmin = z.strictObject({
  name: z.string().trim().min(2).max(60),
  email: AdminEmail,
  role: AdminRole,
  permissions: z.array(AdminPermission).max(AdminPermission.options.length),
});
export type InviteAdmin = z.infer<typeof InviteAdmin>;

export const UpdateAdmin = z.strictObject({
  role: AdminRole.optional(),
  permissions: z.array(AdminPermission).max(AdminPermission.options.length).optional(),
});
export type UpdateAdmin = z.infer<typeof UpdateAdmin>;
