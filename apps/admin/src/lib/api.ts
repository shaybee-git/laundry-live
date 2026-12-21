import { type ApiTransport, createApiClient } from '@dhulai/api-client';
import { MOCK_ADMIN_OTP, MOCK_ORIGIN, mockAdminAuthorization, mockFetch } from '@dhulai/mocks';
import { endSession, getSession } from '@/lib/session';
import { env } from './env';

const mockAuthorization = () => {
  const { adminId } = getSession();
  return adminId ? mockAdminAuthorization(adminId) : null;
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

/** With the mock API there is no email; the verify screen fills this in, like the SMS auto-fill. */
export const simulatedEmailCode: string | null = env.mocks === 'off' ? null : MOCK_ADMIN_OTP;
