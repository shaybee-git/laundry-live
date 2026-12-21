import Constants from 'expo-constants';
import { z } from 'zod';

const AppEnv = z.enum(['development', 'staging', 'production']);
const DEV_API_URL = 'http://localhost:4000';
const DEV_MOCK_SERVER_URL = 'http://localhost:4010';

/** `app`: mocks inside the app. `server`: the shared mock server, for the cross-app loop. */
const MockMode = z.enum(['off', 'app', 'server']);

const RuntimeEnv = z
  .object({
    appEnv: AppEnv,
    apiUrl: z.url(),
    mocks: MockMode,
    mockServerUrl: z.url(),
  })
  .refine((env) => env.appEnv === 'development' || env.apiUrl.startsWith('https://'), {
    message: 'EXPO_PUBLIC_API_URL must use https:// outside development',
    path: ['apiUrl'],
  })
  .refine((env) => env.appEnv !== 'production' || env.mocks === 'off', {
    message: 'A production build must not use the mock API',
    path: ['mocks'],
  });

export type RuntimeEnv = z.infer<typeof RuntimeEnv>;

const BuildExtra = z.object({ appEnv: AppEnv.default('development') });
const { appEnv } = BuildExtra.parse(Constants.expoConfig?.extra ?? {});

const requestedMocks = process.env.EXPO_PUBLIC_API_MOCKS;

/** Validated runtime config. Throws at start-up if a build is misconfigured. */
export const env: RuntimeEnv = RuntimeEnv.parse({
  appEnv,
  // EXPO_PUBLIC_* values are inlined at build time; a local default only in development.
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? (appEnv === 'development' ? DEV_API_URL : undefined),
  // Development uses the in-app mocks unless EXPO_PUBLIC_API_MOCKS says `server` or `off`.
  mocks:
    appEnv !== 'development'
      ? 'off'
      : requestedMocks === 'server' || requestedMocks === 'off'
        ? requestedMocks
        : 'app',
  mockServerUrl: process.env.EXPO_PUBLIC_MOCK_SERVER_URL ?? DEV_MOCK_SERVER_URL,
});
