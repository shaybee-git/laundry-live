import { z } from 'zod';

/** Non-guessable resource ID (ULID in the real API). Never a display number. */
export const Id = z.string().min(10).max(40);
export type Id = z.infer<typeof Id>;

/** Money in integer paisa (Rs 1 = 100 paisa). Only the server computes totals. */
export const Paisa = z.int().min(0).max(1_000_000_000);
export type Paisa = z.infer<typeof Paisa>;

/** A signed paisa amount, for ledgers (top-ups positive, payments negative). */
export const SignedPaisa = z.int().min(-1_000_000_000).max(1_000_000_000);

/** UTC instant, ISO 8601 (`2026-12-19T13:00:00.000Z`). */
export const Instant = z.iso.datetime();
export type Instant = z.infer<typeof Instant>;

/** A calendar day in Asia/Karachi (`2026-12-19`). */
export const DayKey = z.iso.date();
export type DayKey = z.infer<typeof DayKey>;

/** Human order number for display only, e.g. `DH-10482`. */
export const OrderNumber = z.string().regex(/^DH-\d{4,8}$/);

/** A time window (pickup or delivery slot). */
export const TimeWindow = z.object({ start: Instant, end: Instant });
export type TimeWindow = z.infer<typeof TimeWindow>;

/** Header every money-moving request must carry (checkout, top-up, tip). */
export const IDEMPOTENCY_HEADER = 'Idempotency-Key';

/** The one error format every endpoint returns. */
export const ApiErrorBody = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
    requestId: z.string(),
  }),
});
export type ApiErrorBody = z.infer<typeof ApiErrorBody>;

/** Machine-readable error codes the apps react to. */
export const API_ERROR_CODES = [
  'VALIDATION_FAILED',
  'UNAUTHENTICATED',
  'FORBIDDEN',
  'NOT_FOUND',
  'CONFLICT',
  'RATE_LIMITED',
  'OTP_INVALID',
  'OTP_EXPIRED',
  /** Sign-up: the email or mobile number already belongs to an account. */
  'EMAIL_TAKEN',
  'PHONE_TAKEN',
  /** Sign-in: one message for a wrong identifier or password, so neither is revealed. */
  'INVALID_CREDENTIALS',
  /** Password reset link used, expired or never issued. */
  'RESET_LINK_INVALID',
  'PROMO_NOT_ELIGIBLE',
  'SLOT_FULL',
  'ZONE_NOT_SERVED',
  'PAYMENT_DECLINED',
  /** A wrong delivery code or bag tag; the rider app shakes the boxes. */
  'CODE_INVALID',
  'INTERNAL',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];
