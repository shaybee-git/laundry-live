import { type NextRequest, NextResponse } from 'next/server';
import { CUSTOMER_PRIVATE, ROUTES } from '@/constants/routes';
import { SESSION_COOKIES } from '@/constants/session';

/**
 * Route protection scaffolding (Phase 5, mocked roles). Signed-out visitors
 * are sent to the right sign-in page and come back after. The server API
 * still checks every request; this only keeps people off pages they can't use.
 * Phase 6 checks the real HttpOnly session cookie here.
 */
const ID = /^[0-9A-Za-z]{10,40}$/;

function redirectToSignIn(request: NextRequest, signIn: string): NextResponse {
  const url = new URL(signIn, request.url);
  url.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith(ROUTES.admin) && pathname !== ROUTES.adminSignIn) {
    const id = request.cookies.get(SESSION_COOKIES.admin)?.value;
    if (!id || !ID.test(id)) return redirectToSignIn(request, ROUTES.adminSignIn);
  }

  if (CUSTOMER_PRIVATE.some((path) => pathname.startsWith(path))) {
    const id = request.cookies.get(SESSION_COOKIES.customer)?.value;
    if (!id || !ID.test(id)) return redirectToSignIn(request, ROUTES.signIn);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/app/checkout/:path*', '/app/orders/:path*', '/app/account/:path*'],
};
