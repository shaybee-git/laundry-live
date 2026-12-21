import { z } from 'zod';
import { Id, Instant, Paisa, SignedPaisa } from './common';

export const Me = z.object({
  id: Id,
  name: z.string().max(80),
  initials: z.string().max(3),
  /** E.164, e.g. +923001234567. Shown formatted as 0300 123 4567. */
  phone: z.string().regex(/^\+92\d{10}$/),
  stats: z.object({ orders: z.int().min(0), saved: Paisa }),
  orderUpdates: z.boolean(),
  savedAddresses: z.int().min(0),
  paymentSummary: z.string().max(80),
});
export type Me = z.infer<typeof Me>;

export const UpdateMe = z.strictObject({
  name: z.string().trim().min(2).max(80).optional(),
  orderUpdates: z.boolean().optional(),
});
export type UpdateMe = z.infer<typeof UpdateMe>;

export const CareProfile = z.object({
  detergent: z.enum(['regular', 'sensitive', 'eco']),
  shirts: z.enum(['folded', 'hangers']),
  starch: z.enum(['none', 'light', 'medium', 'firm']),
  fragranceFree: z.boolean(),
  notes: z.string().max(300),
});
export type CareProfile = z.infer<typeof CareProfile>;
export const SaveCareProfile = CareProfile.strict();

export const LedgerEntry = z.object({
  id: Id,
  kind: z.enum(['order', 'top_up', 'referral', 'cashback', 'refund']),
  title: z.string().max(80),
  at: Instant,
  amount: SignedPaisa,
});
export type LedgerEntry = z.infer<typeof LedgerEntry>;

export const Wallet = z.object({
  balance: Paisa,
  referralCredit: Paisa,
  cashbackPercent: z.number().min(0).max(100),
  topUpAmounts: z.array(Paisa).min(1).max(6),
  autoTopUp: z.object({ enabled: z.boolean(), amount: Paisa, below: Paisa }),
  ledger: z.array(LedgerEntry).max(100),
  /** The card used for top-ups, e.g. "Visa •••• 4417". */
  topUpMethod: z.object({ id: Id, label: z.string().max(60) }).nullable(),
});
export type Wallet = z.infer<typeof Wallet>;

export const TopUp = z.strictObject({
  amount: Paisa.min(10_000).max(5_000_000),
  paymentMethodId: Id,
});
export type TopUp = z.infer<typeof TopUp>;

export const SetAutoTopUp = z.strictObject({ enabled: z.boolean() });

export const ClubPlan = z.object({
  id: Id,
  period: z.enum(['monthly', 'yearly']),
  price: Paisa,
  /** Percentage saved against paying monthly for a year. */
  savingPercent: z.int().min(0).max(100),
});
export type ClubPlan = z.infer<typeof ClubPlan>;

export const Club = z.object({
  plans: z.array(ClubPlan).min(1).max(4),
  member: z.boolean(),
  referral: z.object({ code: z.string().max(20), give: Paisa, get: Paisa }),
});
export type Club = z.infer<typeof Club>;

export const JoinClub = z.strictObject({ planId: Id, paymentMethodId: Id });
