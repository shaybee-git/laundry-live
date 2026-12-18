import { type ApiTransport, createApiClient } from '@dhulai/api-client';
import { MOCK_ORIGIN, MOCK_SESSION, mockFetch } from '@dhulai/mocks';
import { endSession, getSession } from '@/lib/session';
import { env } from './env';

/**
 * The app's only connection to the API. In Phases 3–5 it answers from
 * @dhulai/mocks inside the app; from Phase 6 it calls the real API with the
 * token from secure storage. Screens never see the difference.
 */
const transport: ApiTransport = env.useMocks
  ? {
      baseUrl: MOCK_ORIGIN,
      fetch: mockFetch,
      getAuthorization: () => (getSession().signedIn ? `Bearer ${MOCK_SESSION}` : null),
      onUnauthenticated: endSession,
    }
  : {
      baseUrl: env.apiUrl,
      fetch: (input, init) => fetch(input, init),
      // Real tokens arrive in Phase 6 (expo-secure-store); until then no session.
      getAuthorization: () => null,
      onUnauthenticated: endSession,
    };

export const api = createApiClient(transport);
