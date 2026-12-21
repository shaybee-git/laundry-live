import {
  OtpRequested,
  ResetLinkSent,
  type ForgotPassword,
  type ResetPassword,
  type SignIn,
  type SignUp,
  type VerifySignUp,
} from '@dhulai/contracts';
import { type AccountRecord, type Audience, MOCK_EMAIL_CODE } from '../db/auth-seed';
import { db } from '../db/store';
import { apiError, MockHttpError, respond } from './http';
import { newId } from './ids';

const RESEND_SECONDS = 60;
const CODE_TTL_MS = 5 * 60 * 1000;
const MAX_CODE_ATTEMPTS = 5;
const MAX_FAILED_SIGN_INS = 5;
const LOCK_MS = 15 * 60 * 1000;
const RESET_TTL_MINUTES = 30;

const fail = (...args: Parameters<typeof apiError>): never => {
  throw new MockHttpError(apiError(...args));
};

const accountsOf = (audience: Audience) =>
  db.auth.accounts.filter((account) => account.audience === audience);

/** Duplicate check, run before the code is sent and again before the account is made. */
function assertFree(audience: Audience, email: string, phone: string): void {
  const accounts = accountsOf(audience);
  if (accounts.some((account) => account.email === email))
    fail('EMAIL_TAKEN', 'An account already uses this email. Sign in instead.');
  if (accounts.some((account) => account.phone === phone))
    fail('PHONE_TAKEN', 'An account already uses this mobile number. Sign in instead.');
}

/** Sign-up step 1: keep the details pending and email a 6-digit code. Nothing goes by SMS. */
export function startSignUp(audience: Audience, input: SignUp): Response {
  assertFree(audience, input.email, input.phone);
  const now = Date.now();
  const last = db.auth.pending.find((p) => p.audience === audience && p.email === input.email);
  if (last && now - last.sentAt < RESEND_SECONDS * 1000)
    fail('RATE_LIMITED', 'Wait before asking for another code.');
  // One pending sign-up per email and per mobile number.
  db.auth.pending = db.auth.pending.filter(
    (p) => p.audience !== audience || (p.email !== input.email && p.phone !== input.phone),
  );
  db.auth.pending.push({ audience, ...input, attempts: 0, sentAt: now });
  db.auth.outbox.push({
    audience,
    email: input.email,
    kind: 'sign_up_code',
    value: MOCK_EMAIL_CODE,
  });
  return respond(OtpRequested, {
    length: MOCK_EMAIL_CODE.length,
    resendInSeconds: RESEND_SECONDS,
    expiresInSeconds: CODE_TTL_MS / 1000,
  });
}

/** Sends the code again to a sign-up that is still pending. */
export function resendSignUpCode(audience: Audience, email: string): Response {
  const pending = db.auth.pending.find((p) => p.audience === audience && p.email === email);
  if (!pending) return fail('OTP_EXPIRED', 'Start again to get a new code.');
  const { phone, password } = pending;
  return startSignUp(audience, { phone, email, password });
}

/** Sign-up step 2: check the emailed code, then create the account. */
export function verifySignUp(audience: Audience, input: VerifySignUp): AccountRecord {
  const pending = db.auth.pending.find((p) => p.audience === audience && p.email === input.email);
  if (!pending) return fail('OTP_EXPIRED', 'Start again to get a new code.');
  if (Date.now() - pending.sentAt > CODE_TTL_MS)
    return fail('OTP_EXPIRED', 'This code has expired.');
  pending.attempts += 1;
  if (pending.attempts > MAX_CODE_ATTEMPTS)
    return fail('RATE_LIMITED', 'Too many attempts. Ask for a new code.');
  if (input.code !== MOCK_EMAIL_CODE) return fail('OTP_INVALID', 'That code is not right.');
  db.auth.pending = db.auth.pending.filter((p) => p !== pending);
  assertFree(audience, pending.email, pending.phone);
  const account: AccountRecord = {
    id: newId(),
    audience,
    phone: pending.phone,
    email: pending.email,
    password: pending.password,
    riderId: null,
    vendorId: null,
    failedSignIns: 0,
    lockedUntil: 0,
  };
  db.auth.accounts.push(account);
  return account;
}

/** Email or mobile + password. Never sends a code. Locks for 15 minutes after 5 misses. */
export function signIn(audience: Audience, input: SignIn): AccountRecord {
  const account = accountsOf(audience).find(
    (candidate) => candidate.email === input.identifier || candidate.phone === input.identifier,
  );
  const now = Date.now();
  if (account && account.lockedUntil > now)
    return fail('RATE_LIMITED', 'Too many tries. Wait a few minutes or reset your password.');
  if (!account || account.password !== input.password) {
    if (account) {
      account.failedSignIns += 1;
      if (account.failedSignIns >= MAX_FAILED_SIGN_INS) {
        account.failedSignIns = 0;
        account.lockedUntil = now + LOCK_MS;
      }
    }
    return fail('INVALID_CREDENTIALS', 'That email, mobile number or password is not right.');
  }
  account.failedSignIns = 0;
  return account;
}

/** 43 URL-safe characters. Mock only (Hermes has no Web Crypto); the API uses a CSPRNG. */
function resetToken(): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let token = '';
  for (let i = 0; i < 43; i += 1) token += alphabet.charAt(Math.floor(Math.random() * 64));
  return token;
}

/** Emails a single-use reset link if the account exists; the answer is the same either way. */
export function forgotPassword(audience: Audience, input: ForgotPassword): Response {
  const account = accountsOf(audience).find((candidate) => candidate.email === input.email);
  if (account) {
    const token = resetToken();
    db.auth.resets = db.auth.resets.filter((link) => link.accountId !== account.id);
    db.auth.resets.push({
      token,
      accountId: account.id,
      expiresAt: Date.now() + RESET_TTL_MINUTES * 60 * 1000,
    });
    db.auth.outbox.push({ audience, email: account.email, kind: 'reset_link', value: token });
  }
  return respond(ResetLinkSent, { expiresInMinutes: RESET_TTL_MINUTES });
}

/** Sets the new password from a valid link; the link then stops working. */
export function resetPassword(audience: Audience, input: ResetPassword): Response {
  const link = db.auth.resets.find((candidate) => candidate.token === input.token);
  const account = link && db.auth.accounts.find((candidate) => candidate.id === link.accountId);
  if (!link || !account || account.audience !== audience || link.expiresAt < Date.now())
    return fail('RESET_LINK_INVALID', 'This reset link has expired. Ask for a new one.');
  account.password = input.password;
  account.failedSignIns = 0;
  account.lockedUntil = 0;
  db.auth.resets = db.auth.resets.filter((candidate) => candidate.accountId !== account.id);
  return new Response(null, { status: 204 });
}

/** The last email the mock "sent" to this address (dev builds only; no mailbox exists). */
export function mockLastEmail(email: string, kind: 'sign_up_code' | 'reset_link'): string | null {
  const address = email.trim().toLowerCase();
  const sent = db.auth.outbox.filter((item) => item.email === address && item.kind === kind);
  return sent.at(-1)?.value ?? null;
}
