import { z } from 'zod';

/** `app`: mocks inside the browser tab. `server`: the shared mock server (cross-app loop). */
const MockMode = z.enum(['off', 'app', 'server']);
export type MockMode = z.infer<typeof MockMode>;

const PublicEnv = z.object({
  apiUrl: z.url(),
  mocks: MockMode,
  mockServerUrl: z.url(),
});

/**
 * Config the browser may read. NEXT_PUBLIC_* values are inlined at build time;
 * `src/lib/env.ts` checks on the server that production never uses mocks.
 */
export const publicEnv = PublicEnv.parse({
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
  mocks: process.env.NEXT_PUBLIC_API_MOCKS ?? 'app',
  mockServerUrl: process.env.NEXT_PUBLIC_MOCK_SERVER_URL ?? 'http://localhost:4010',
});
