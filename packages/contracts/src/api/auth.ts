import { z } from 'zod';

/** Phone in E.164 for Pakistan mobiles. */
export const PkPhone = z.string().regex(/^\+923\d{9}$/);

export const RequestOtp = z.strictObject({ phone: PkPhone });
export type RequestOtp = z.infer<typeof RequestOtp>;

/** The code itself is never in a response; only when the next send is allowed. */
export const OtpRequested = z.object({
  length: z.int().min(4).max(6),
  resendInSeconds: z.int().min(0).max(600),
  expiresInSeconds: z.int().min(60).max(600),
});
export type OtpRequested = z.infer<typeof OtpRequested>;

export const VerifyOtp = z.strictObject({
  phone: PkPhone,
  code: z.string().regex(/^\d{4,6}$/),
});
export type VerifyOtp = z.infer<typeof VerifyOtp>;

/** Tokens arrive in Phase 6 (secure storage); the mock session is cookie-less. */
export const Session = z.object({ userId: z.string().min(10).max(40), isNewUser: z.boolean() });
export type Session = z.infer<typeof Session>;

export const SocialProvider = z.enum(['apple', 'google']);
