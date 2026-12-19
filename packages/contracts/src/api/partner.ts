import { z } from 'zod';
import { PkPhone } from './auth';
import { ServiceKey } from './catalog';
import { Id, Instant, OrderNumber, Paisa, TimeWindow } from './common';

/** Lahore launch zones (master prompt §1). */
export const Zone = z.enum([
  'Gulberg',
  'DHA',
  'Johar Town',
  'Model Town',
  'Cantt',
  'Garden Town',
  'Faisal Town',
  'Bahria Town',
]);
export type Zone = z.infer<typeof Zone>;

/** One Partner app, two roles; the server decides which ones a phone holds. */
export const PartnerRole = z.enum(['rider', 'vendor']);
export type PartnerRole = z.infer<typeof PartnerRole>;

/** `sign_in` for an existing partner, `register` for a new rider's phone check. */
export const PartnerOtpPurpose = z.enum(['sign_in', 'register']);
export type PartnerOtpPurpose = z.infer<typeof PartnerOtpPurpose>;

export const PartnerRequestOtp = z.strictObject({
  phone: PkPhone,
  role: PartnerRole,
  purpose: PartnerOtpPurpose,
});
export type PartnerRequestOtp = z.infer<typeof PartnerRequestOtp>;

export const PartnerVerifyOtp = PartnerRequestOtp.extend({ code: z.string().regex(/^\d{4,6}$/) });
export type PartnerVerifyOtp = z.infer<typeof PartnerVerifyOtp>;

/** Tokens arrive in Phase 6 (secure storage); the mock session is keyed by partner ID. */
export const PartnerSession = z.object({
  partnerId: Id,
  role: PartnerRole,
  /** A rider whose phone is verified but who has not sent an application yet. */
  needsApplication: z.boolean(),
});
export type PartnerSession = z.infer<typeof PartnerSession>;

/* ---------- uploads ---------- */

export const UploadKind = z.enum([
  'selfie',
  'cnic_front',
  'cnic_back',
  'licence',
  'bag_photo',
  'catalog_photo',
]);
export type UploadKind = z.infer<typeof UploadKind>;

export const UPLOAD_MAX_BYTES = 8 * 1024 * 1024;

/** Ask for a signed upload URL; the server checks the bytes again after upload (Phase 8). */
export const CreateUpload = z.strictObject({
  kind: UploadKind,
  contentType: z.enum(['image/jpeg', 'image/png', 'image/heic', 'image/webp']),
  size: z.int().min(1).max(UPLOAD_MAX_BYTES),
});
export type CreateUpload = z.infer<typeof CreateUpload>;

export const UploadTicket = z.object({
  uploadId: Id,
  uploadUrl: z.url(),
  expiresAt: Instant,
});
export type UploadTicket = z.infer<typeof UploadTicket>;

/* ---------- rider registration ---------- */

/** CNIC as printed: `35202-1234567-1`. */
export const CnicNumber = z.string().regex(/^\d{5}-\d{7}-\d$/);

export const PayoutKind = z.enum(['jazzcash', 'easypaisa', 'bank']);
export type PayoutKind = z.infer<typeof PayoutKind>;

export const PayoutAccount = z.strictObject({
  kind: PayoutKind,
  /** Wallet number (03xx…) or bank IBAN (PK + 22). */
  account: z
    .string()
    .trim()
    .regex(/^(03\d{9}|PK\d{2}[A-Z]{4}\d{16})$/),
});
export type PayoutAccount = z.infer<typeof PayoutAccount>;

export const CreateRiderApplication = z.strictObject({
  fullName: z.string().trim().min(3).max(60),
  zone: Zone,
  selfieUploadId: Id,
  cnicNumber: CnicNumber,
  cnicFrontUploadId: Id,
  cnicBackUploadId: Id,
  bikeRegistration: z.string().trim().min(3).max(20),
  licenceUploadId: Id.nullable(),
  payout: PayoutAccount,
  termsAccepted: z.literal(true),
});
export type CreateRiderApplication = z.infer<typeof CreateRiderApplication>;

/** `NONE` = phone verified, no application yet. */
export const RiderState = z.enum(['NONE', 'PENDING', 'APPROVED', 'DECLINED', 'BANNED']);
export type RiderState = z.infer<typeof RiderState>;

export const RiderCode = z.string().regex(/^DR-\d{4}$/);

export const RiderProfile = z.object({
  role: z.literal('rider'),
  id: Id,
  name: z.string().max(60),
  zone: Zone.nullable(),
  status: RiderState,
  riderCode: RiderCode.nullable(),
  submittedAt: Instant.nullable(),
  faceMatchPercent: z.int().min(0).max(100).nullable(),
  /** Who approved, e.g. "Hamza R."; null until decided. */
  decidedBy: z.string().max(40).nullable(),
  declineReason: z.string().max(200).nullable(),
  cnicVerified: z.boolean(),
  vehicle: z.string().max(60).nullable(),
  /** Masked, e.g. "JazzCash •••• 112". */
  payoutLabel: z.string().max(40).nullable(),
  online: z.boolean(),
});
export type RiderProfile = z.infer<typeof RiderProfile>;

export const StaffMember = z.object({
  name: z.string().max(60),
  role: z.enum(['owner', 'staff']),
});

export const VendorProfile = z.object({
  role: z.literal('vendor'),
  id: Id,
  shopName: z.string().max(60),
  area: z.string().max(60),
  address: z.string().max(120),
  staff: z.array(StaffMember).max(30),
  payoutLabel: z.string().max(40),
});
export type VendorProfile = z.infer<typeof VendorProfile>;

export const PartnerMe = z.discriminatedUnion('role', [RiderProfile, VendorProfile]);
export type PartnerMe = z.infer<typeof PartnerMe>;

export const SetShift = z.strictObject({ online: z.boolean() });

/* ---------- rider tasks ---------- */

export const TaskKind = z.enum(['pickup', 'drop', 'collect', 'deliver']);
export type TaskKind = z.infer<typeof TaskKind>;

export const RiderTask = z.object({
  id: Id,
  kind: TaskKind,
  orderId: Id,
  orderNumber: OrderNumber,
  /** Customer for pickups and deliveries, the laundry for drops and collections. */
  placeName: z.string().max(60),
  area: z.string().max(60),
  address: z.string().max(120),
  window: TimeWindow,
  pieces: z.int().min(0).max(999),
  payment: z.enum(['prepaid', 'cash', 'card', 'wallet', 'jazzcash', 'easypaisa']),
  /** Cash the rider must collect on this task. */
  cashToCollect: Paisa,
  distanceKm: z.number().min(0).max(100),
  etaMinutes: z.int().min(0).max(600),
  hasGateCode: z.boolean(),
  /** The rider has slid "arrived" on this task. */
  arrived: z.boolean(),
});
export type RiderTask = z.infer<typeof RiderTask>;

export const RiderTaskList = z.object({
  stats: z.object({
    done: z.int().min(0),
    total: z.int().min(0),
    earningsToday: Paisa,
    cashHeld: Paisa,
  }),
  zone: Zone,
  tasks: z.array(RiderTask).max(50),
});
export type RiderTaskList = z.infer<typeof RiderTaskList>;

export const ExpectedLine = z.object({
  key: z.string().min(1).max(40),
  name: z.string().max(80),
  service: ServiceKey,
  expected: z.int().min(1).max(99),
});
export type ExpectedLine = z.infer<typeof ExpectedLine>;

export const RiderTaskDetail = RiderTask.extend({
  contact: z.object({
    name: z.string().max(60),
    initials: z.string().max(3),
    /** Gate code and arrival note from the customer's address. */
    note: z.string().max(200),
  }),
  lines: z.array(ExpectedLine).max(50),
  /** Tag scanned at pickup; null before. */
  bagTag: z.string().max(20).nullable(),
  bagCount: z.int().min(0).max(20),
  /** Next turn on the stylised map (turn-by-turn arrives with Google Maps, Phase 8). */
  turn: z.object({ metres: z.int().min(0).max(100_000), street: z.string().max(80) }),
});
export type RiderTaskDetail = z.infer<typeof RiderTaskDetail>;

export const ConfirmPickup = z.strictObject({
  counts: z.record(z.string().min(1).max(40), z.int().min(0).max(99)),
  bagPhotoUploadId: Id.nullable(),
  bagTag: z.string().trim().min(4).max(20),
  notes: z.string().trim().max(500),
});
export type ConfirmPickup = z.infer<typeof ConfirmPickup>;

export const ConfirmHandover = z.strictObject({ bagTag: z.string().trim().min(4).max(20) });
export type ConfirmHandover = z.infer<typeof ConfirmHandover>;

export const ConfirmDelivery = z.strictObject({
  code: z.string().regex(/^\d{4}$/),
  /** Cash taken from the customer on a cash order; null when prepaid. */
  cashReceived: Paisa.nullable(),
  doorPhotoUploadId: Id.nullable(),
});
export type ConfirmDelivery = z.infer<typeof ConfirmDelivery>;

export const FailTask = z.strictObject({
  reason: z.enum(['customer_unavailable', 'wrong_address', 'other']),
  note: z.string().trim().max(300),
});
export type FailTask = z.infer<typeof FailTask>;

export const TaskResult = z.object({
  task: RiderTaskDetail,
  /** What happens next, e.g. a drop task created after a pickup. */
  nextTaskId: Id.nullable(),
});
export type TaskResult = z.infer<typeof TaskResult>;

export const EarningsRange = z.enum(['today', 'week']);
export type EarningsRange = z.infer<typeof EarningsRange>;

export const RiderEarnings = z.object({
  range: EarningsRange,
  total: Paisa,
  tasks: z.int().min(0),
  /** Change against the same period last week, in percent. */
  changePercent: z.int().min(-100).max(1000),
  /** Monday-first daily totals for the current week. */
  week: z.array(Paisa).length(7),
  todayIndex: z.int().min(0).max(6),
  breakdown: z.object({ taskPay: Paisa, peakBonus: Paisa, tips: Paisa }),
  cashToDeposit: Paisa,
  hub: z.string().max(60),
  depositBy: z.string().regex(/^\d{2}:\d{2}$/),
  periodStart: Instant,
});
export type RiderEarnings = z.infer<typeof RiderEarnings>;

/* ---------- laundry partner ---------- */

export const VendorStage = z.enum(['received', 'washing', 'pressing', 'ready']);
export type VendorStage = z.infer<typeof VendorStage>;

export const VendorOrder = z.object({
  id: Id,
  number: OrderNumber,
  /** First name and initial only. */
  customerName: z.string().max(40),
  pieces: z.int().min(0).max(999),
  itemsSummary: z.string().max(160),
  due: Instant,
  stage: VendorStage,
  careNotes: z.string().max(200),
  /** Ready and waiting for the rider to collect. */
  awaitingRider: z.boolean(),
  bagPhotos: z.int().min(0).max(20),
});
export type VendorOrder = z.infer<typeof VendorOrder>;

export const VendorOrderList = z.object({
  stats: z.object({ inShop: z.int().min(0), ready: z.int().min(0), earnedToday: Paisa }),
  items: z.array(VendorOrder).max(200),
});
export type VendorOrderList = z.infer<typeof VendorOrderList>;

export const AdvanceStage = z.strictObject({ to: VendorStage });

export const VendorIssue = z.strictObject({
  kind: z.enum(['damage_found', 'missing_item', 'stain_wont_clear', 'other']),
  note: z.string().trim().max(500),
});
export type VendorIssue = z.infer<typeof VendorIssue>;

export const AddBagPhoto = z.strictObject({ uploadId: Id });

export const IssueReceipt = z.object({ ticketNumber: z.string().max(20) });

export const VendorPayouts = z.object({
  weekOrders: z.int().min(0),
  weekTotal: Paisa,
  paidOn: z.iso.date(),
  accountLabel: z.string().max(40),
  /** Monday-first daily earnings. */
  daily: z.array(Paisa).length(7),
  breakdown: z.array(z.object({ service: ServiceKey, orders: z.int().min(0), amount: Paisa })),
  platformFeePercent: z.int().min(0).max(100),
  platformFee: Paisa,
});
export type VendorPayouts = z.infer<typeof VendorPayouts>;
