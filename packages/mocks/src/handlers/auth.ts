import {
  API_ROUTES,
  ForgotPassword,
  ResendSignUpCode,
  ResetPassword,
  Session,
  SignIn,
  SignUp,
  VerifySignUp,
} from '@dhulai/contracts';
import { http } from 'msw';
import { ME } from '../db/seed';
import {
  forgotPassword,
  resendSignUpCode,
  resetPassword,
  signIn,
  startSignUp,
  verifySignUp,
} from '../lib/accounts';
import { guard, mockUrl, readBody, respond } from '../lib/http';

/**
 * Customer accounts: email + password, an emailed code only at sign-up, and
 * password reset by emailed link. As the real API will do it: codes and
 * links never leave the server, and sign-in never sends a code.
 */
export const authHandlers = [
  http.post(
    mockUrl(API_ROUTES.signUp),
    guard(async ({ request }) => startSignUp('customer', await readBody(request, SignUp))),
  ),
  http.post(
    mockUrl(API_ROUTES.resendSignUpCode),
    guard(async ({ request }) => {
      const { email } = await readBody(request, ResendSignUpCode);
      return resendSignUpCode('customer', email);
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.verifySignUp),
    guard(async ({ request }) => {
      verifySignUp('customer', await readBody(request, VerifySignUp));
      // The mock has one sample customer's orders and wallet; a new account sees them too.
      return respond(Session, { userId: ME.id, isNewUser: true });
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.signIn),
    guard(async ({ request }) => {
      signIn('customer', await readBody(request, SignIn));
      return respond(Session, { userId: ME.id, isNewUser: false });
    }),
  ),
  http.post(
    mockUrl(API_ROUTES.forgotPassword),
    guard(async ({ request }) =>
      forgotPassword('customer', await readBody(request, ForgotPassword)),
    ),
  ),
  http.post(
    mockUrl(API_ROUTES.resetPassword),
    guard(async ({ request }) => resetPassword('customer', await readBody(request, ResetPassword))),
  ),
  http.post(mockUrl(API_ROUTES.signOut), () => new Response(null, { status: 204 })),
];
