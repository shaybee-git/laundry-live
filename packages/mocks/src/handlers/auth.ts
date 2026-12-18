import { API_ROUTES, OtpRequested, RequestOtp, Session, VerifyOtp } from '@dhulai/contracts';
import { http } from 'msw';
import { MOCK_OTP, ME } from '../db/seed';
import { db } from '../db/store';
import { mockUrl, apiError, guard, readBody, respond } from '../lib/http';

const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;

/** Server-side OTP, as the real API will do it: the code never leaves the server. */
export const authHandlers = [
  http.post(
    mockUrl(API_ROUTES.requestOtp),
    guard(async ({ request }) => {
      const { phone } = await readBody(request, RequestOtp);
      const now = Date.now();
      if (db.otp?.phone === phone && now - db.otp.sentAt < RESEND_SECONDS * 1000) {
        return apiError('RATE_LIMITED', 'Wait before asking for another code.');
      }
      db.otp = { phone, attempts: 0, sentAt: now };
      return respond(OtpRequested, {
        length: MOCK_OTP.length,
        resendInSeconds: RESEND_SECONDS,
        expiresInSeconds: 300,
      });
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.verifyOtp),
    guard(async ({ request }) => {
      const { phone, code } = await readBody(request, VerifyOtp);
      if (!db.otp || db.otp.phone !== phone) return apiError('OTP_EXPIRED', 'Ask for a new code.');
      if (Date.now() - db.otp.sentAt > 5 * 60 * 1000)
        return apiError('OTP_EXPIRED', 'This code has expired.');
      db.otp.attempts += 1;
      if (db.otp.attempts > MAX_ATTEMPTS)
        return apiError('RATE_LIMITED', 'Too many attempts. Ask for a new code.');
      if (code !== MOCK_OTP) return apiError('OTP_INVALID', 'That code is not right.');
      db.otp = null;
      return respond(Session, { userId: ME.id, isNewUser: false });
    }),
  ),
  http.post(mockUrl(API_ROUTES.signOut), () => new Response(null, { status: 204 })),
];
