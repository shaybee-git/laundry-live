import Constants from 'expo-constants';
import { z } from 'zod';

const AppEnv = z.enum(['development', 'staging', 'production']);
const DEV_API_URL = 'http://localhost:4000';
const DEV_MOCK_SERVER_URL = 'http://localhost:4010';

const RuntimeEnv = z
  .object({
    appEnv: AppEnv,
    apiUrl: z.url(),
    /** Phases 3–5: answer API calls from @dhulai/mocks inside the app. */
    useMocks: z.boolean(),
    /**
     * EXPO_PUBLIC_API_MOCKS=server: the mocks answer from the shared mock
     * server instead, so the customer, partner and admin apps see one state.
     */
    mockServerUrl: z.url().nullable(),
  })
  .refine((env) => env.appEnv === 'development' || env.apiUrl.startsWith('https://'), {
    message: 'EXPO_PUBLIC_API_URL must use https:// outside development',
    path: ['apiUrl'],
  })
  .refine((env) => env.appEnv !== 'production' || !env.useMocks, {
    message: 'A production build must not use the mock API',
    path: ['useMocks'],
  });

export type RuntimeEnv = z.infer<typeof RuntimeEnv>;

const BuildExtra = z.object({ appEnv: AppEnv.default('development') });
const { appEnv } = BuildExtra.parse(Constants.expoConfig?.extra ?? {});

/** Validated runtime config. Throws at start-up if a build is misconfigured. */
export const env: RuntimeEnv = RuntimeEnv.parse({
  appEnv,
  // EXPO_PUBLIC_* values are inlined at build time; a local default only in development.
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? (appEnv === 'development' ? DEV_API_URL : undefined),
  // Mocks are on in development unless EXPO_PUBLIC_API_MOCKS=off.
  useMocks: appEnv === 'development' && process.env.EXPO_PUBLIC_API_MOCKS !== 'off',
  mockServerUrl:
    appEnv === 'development' && process.env.EXPO_PUBLIC_API_MOCKS === 'server'
      ? (process.env.EXPO_PUBLIC_MOCK_SERVER_URL ?? DEV_MOCK_SERVER_URL)
      : null,
});
