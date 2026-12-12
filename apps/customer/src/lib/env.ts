import Constants from 'expo-constants';
import { z } from 'zod';

const AppEnv = z.enum(['development', 'staging', 'production']);
const DEV_API_URL = 'http://localhost:4000';

const RuntimeEnv = z
  .object({
    appEnv: AppEnv,
    apiUrl: z.url(),
  })
  .refine((env) => env.appEnv === 'development' || env.apiUrl.startsWith('https://'), {
    message: 'EXPO_PUBLIC_API_URL must use https:// outside development',
    path: ['apiUrl'],
  });

export type RuntimeEnv = z.infer<typeof RuntimeEnv>;

const BuildExtra = z.object({ appEnv: AppEnv.default('development') });
const { appEnv } = BuildExtra.parse(Constants.expoConfig?.extra ?? {});

/** Validated runtime config. Throws at start-up if a build is misconfigured. */
export const env: RuntimeEnv = RuntimeEnv.parse({
  appEnv,
  // EXPO_PUBLIC_* values are inlined at build time; a local default only in development.
  apiUrl: process.env.EXPO_PUBLIC_API_URL ?? (appEnv === 'development' ? DEV_API_URL : undefined),
});
