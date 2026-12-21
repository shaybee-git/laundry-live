'use client';

import { type ApiTransport, createApiClient } from '@dhulai/api-client';
import { endSession, getSessionId, type SessionKind } from '@/lib/session';
import { publicEnv } from './public-env';

/**
 * The website's only connection to the API. In Phase 5 it answers from
 * @dhulai/mocks, in the browser tab or from the shared mock server; the mocks
 * module is loaded only when mocks are on. From Phase 6 it calls the real API,
 * which reads the HttpOnly session cookie. Pages never see the difference.
 */
const mocking = publicEnv.mocks !== 'off';
const loadMocks = () => import('@dhulai/mocks');

/** Placeholder origin; the mock fetch below swaps in the real mock origin. */
const IN_TAB_ORIGIN = 'https://in-tab.invalid';

async function mockAuthorization(kind: SessionKind): Promise<string | null> {
  const id = getSessionId(kind);
  if (!id) return null;
  const mocks = await loadMocks();
  return kind === 'admin' ? mocks.mockAdminAuthorization(id) : `Bearer ${mocks.MOCK_SESSION}`;
}

function mockTransport(kind: SessionKind): ApiTransport {
  const inTab = publicEnv.mocks === 'app';
  return {
    baseUrl: inTab ? IN_TAB_ORIGIN : publicEnv.mockServerUrl,
    // The mock session header is added here, once the mocks module has loaded.
    getAuthorization: () => null,
    onUnauthenticated: () => endSession(kind),
    fetch: async (input, init) => {
      const mocks = await loadMocks();
      const headers = new Headers(init?.headers);
      const authorization = await mockAuthorization(kind);
      if (authorization) headers.set('authorization', authorization);
      const url = String(input).replace(IN_TAB_ORIGIN, mocks.MOCK_ORIGIN);
      return inTab ? mocks.mockFetch(url, { ...init, headers }) : fetch(url, { ...init, headers });
    },
  };
}

function apiTransport(kind: SessionKind): ApiTransport {
  if (mocking) return mockTransport(kind);
  return {
    baseUrl: publicEnv.apiUrl,
    fetch: (input, init) => fetch(input, { ...init, credentials: 'include' }),
    // The real API reads the HttpOnly session cookie; no token lives in the page.
    getAuthorization: () => null,
    onUnauthenticated: () => endSession(kind),
  };
}

/** Customer web app and the marketing pages (catalogue, FAQs). */
export const customerApi = createApiClient(apiTransport('customer'));

/** Admin web. */
export const adminApi = createApiClient(apiTransport('admin'));

/**
 * The code the mock "emails", so the verify step can fill it in for testers.
 * Null with the real API: codes only arrive by email.
 */
export async function simulatedCode(kind: SessionKind): Promise<string | null> {
  if (!mocking) return null;
  const mocks = await loadMocks();
  return kind === 'admin' ? mocks.MOCK_ADMIN_OTP : mocks.MOCK_EMAIL_CODE;
}

/**
 * The password reset link the in-tab mock just "emailed", so testers can open
 * it. Null with the real API or the shared mock server: it only arrives by email.
 */
export async function testResetToken(email: string): Promise<string | null> {
  if (publicEnv.mocks !== 'app') return null;
  const mocks = await loadMocks();
  return mocks.mockLastEmail(email, 'reset_link');
}
