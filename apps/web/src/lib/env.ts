import 'server-only';
import { z } from 'zod';

const ServerEnv = z
  .object({
    APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
    SITE_URL: z.url().default('http://localhost:3000'),
    NEXT_PUBLIC_API_URL: z.url().default('http://localhost:4000'),
  })
  .refine(
    (env) =>
      env.APP_ENV === 'development' ||
      (env.SITE_URL.startsWith('https://') && env.NEXT_PUBLIC_API_URL.startsWith('https://')),
    { message: 'SITE_URL and NEXT_PUBLIC_API_URL must use https:// outside development' },
  );

/** Validated server-side config. Importing it from client code fails the build. */
export const env = ServerEnv.parse(process.env);
