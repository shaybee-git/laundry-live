import { z } from 'zod';

/** Phone in E.164 for Pakistan mobiles. */
export const PkPhone = z.string().regex(/^\+923\d{9}$/);

/** Email, trimmed and lower-cased so the same address can never sign up twice. */
export const Email = z.string().trim().toLowerCase().pipe(z.email().max(254));

/** At least 8 characters with a letter and a number; the server stores only an Argon2id hash. */
export const Password = z
  .string()
  .min(8)
  .max(128)
  .regex(/[A-Za-z]/)
  .regex(/\d/);

/** The 6-digit code emailed at sign-up. Codes are never sent by SMS. */
export const EmailCode = z.string().regex(/^\d{6}$/);

/**
 * Sign-up, step 1: the server checks the email and mobile are free, keeps the
 * details pending and emails a code. No account exists until the code is checked.
 */
export const SignUp = z.strictObject({ phone: PkPhone, email: Email, password: Password });
export type SignUp = z.infer<typeof SignUp>;

/** The code itself is never in a response; only when the next send is allowed. */
export const OtpRequested = z.object({
  length: z.int().min(4).max(6),
  resendInSeconds: z.int().min(0).max(600),
  expiresInSeconds: z.int().min(60).max(600),
});
export type OtpRequested = z.infer<typeof OtpRequested>;

/** Sign-up, step 2: the emailed code. On success the account is created. */
export const VerifySignUp = z.strictObject({ email: Email, code: EmailCode });
export type VerifySignUp = z.infer<typeof VerifySignUp>;

export const ResendSignUpCode = z.strictObject({ email: Email });
export type ResendSignUpCode = z.infer<typeof ResendSignUpCode>;

/** Email or mobile number + password. Signing in never sends a code. */
export const SignIn = z.strictObject({
  identifier: z.union([PkPhone, Email]),
  password: z.string().min(1).max(128),
});
export type SignIn = z.infer<typeof SignIn>;

/** Always answered the same way, so it never tells whether an account exists. */
export const ForgotPassword = z.strictObject({ email: Email });
export type ForgotPassword = z.infer<typeof ForgotPassword>;

export const ResetLinkSent = z.object({ expiresInMinutes: z.int().min(5).max(60) });
export type ResetLinkSent = z.infer<typeof ResetLinkSent>;

/** The single-use token from the emailed link, and the new password. */
export const ResetToken = z.string().regex(/^[A-Za-z0-9_-]{32,128}$/);
export const ResetPassword = z.strictObject({ token: ResetToken, password: Password });
export type ResetPassword = z.infer<typeof ResetPassword>;

/** Tokens arrive in Phase 6 (secure storage); the mock session is cookie-less. */
export const Session = z.object({ userId: z.string().min(10).max(40), isNewUser: z.boolean() });
export type Session = z.infer<typeof Session>;

export const SocialProvider = z.enum(['apple', 'google']);
