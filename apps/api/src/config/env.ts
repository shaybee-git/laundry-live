import { z } from 'zod';

const ApiEnv = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  HOST: z.string().min(1).default('0.0.0.0'),
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
});

export type ApiEnv = z.infer<typeof ApiEnv>;

/** Validates the environment at boot; the API refuses to start with bad config. */
export function loadEnv(source: NodeJS.ProcessEnv = process.env): ApiEnv {
  const result = ApiEnv.safeParse(source);
  if (!result.success) {
    throw new Error(`Invalid API environment:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}

/** Injection token for the validated config. */
export const API_ENV = Symbol('API_ENV');
