import { type ApiTransport, createApiClient } from '@dhulai/api-client';
import {
  MOCK_EMAIL_CODE,
  MOCK_ORIGIN,
  mockFetch,
  mockLastEmail,
  mockPartnerAuthorization,
} from '@dhulai/mocks';
import { endSession, getSession } from '@/lib/session';
import { env } from './env';

const mockAuthorization = () => {
  const { partnerId } = getSession();
  return partnerId ? mockPartnerAuthorization(partnerId) : null;
};

/**
 * The app's only connection to the API. Phases 4–5 answer from @dhulai/mocks,
 * inside the app or from the shared mock server; from Phase 6 it calls the
 * real API with the token from secure storage. Screens never see the difference.
 */
const transports: Record<typeof env.mocks, ApiTransport> = {
  app: {
    baseUrl: MOCK_ORIGIN,
    fetch: mockFetch,
    getAuthorization: mockAuthorization,
    onUnauthenticated: endSession,
  },
  server: {
    baseUrl: env.mockServerUrl,
    fetch: (input, init) => fetch(input, init),
    getAuthorization: mockAuthorization,
    onUnauthenticated: endSession,
  },
  off: {
    baseUrl: env.apiUrl,
    fetch: (input, init) => fetch(input, init),
    // Real tokens arrive in Phase 6 (expo-secure-store); until then no session.
    getAuthorization: () => null,
    onUnauthenticated: endSession,
  },
};

export const api = createApiClient(transports[env.mocks]);

/** With the mock API there is no mailbox; the verify screen types the sign-up code in for you. */
export const simulatedEmailCode: string | null = env.mocks === 'off' ? null : MOCK_EMAIL_CODE;

/**
 * The reset link the in-app mock just "emailed", so testers can open it.
 * Null with the real API or the shared mock server: the link only arrives by email.
 */
export function testResetToken(email: string): string | null {
  return env.mocks === 'app' ? mockLastEmail(email, 'reset_link') : null;
}
