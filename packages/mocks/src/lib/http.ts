import type { ApiErrorCode } from '@dhulai/contracts';
import { HttpResponse, type PathParams } from 'msw';
import type { z } from 'zod';
import { newId } from './ids';

/** Base URL the mocks answer on; the client's base URL in mock mode. */
export const MOCK_ORIGIN = 'https://api.mock.dhulai.local';

/** Full mock URL for a `/v1` route pattern. */
export const mockUrl = (path: string): string => `${MOCK_ORIGIN}${path}`;

/** The bearer value the app's mock session sends (no real token exists yet). */
export const MOCK_SESSION = 'mock-session';

const STATUS: Readonly<Record<ApiErrorCode, number>> = {
  VALIDATION_FAILED: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  RATE_LIMITED: 429,
  OTP_INVALID: 400,
  OTP_EXPIRED: 400,
  EMAIL_TAKEN: 409,
  PHONE_TAKEN: 409,
  INVALID_CREDENTIALS: 401,
  RESET_LINK_INVALID: 400,
  PROMO_NOT_ELIGIBLE: 422,
  SLOT_FULL: 409,
  ZONE_NOT_SERVED: 422,
  PAYMENT_DECLINED: 402,
  CODE_INVALID: 400,
  INTERNAL: 500,
};

/** The API's one error format: `{ error: { code, message, details?, requestId } }`. */
export function apiError(code: ApiErrorCode, message: string, details?: unknown): Response {
  return HttpResponse.json(
    { error: { code, message, ...(details === undefined ? {} : { details }), requestId: newId() } },
    { status: STATUS[code] },
  );
}

/** Thrown by the helpers below; the handler wrapper turns it into a response. */
export class MockHttpError extends Error {
  constructor(readonly response: Response) {
    super('mock http error');
  }
}

export async function readBody<S extends z.ZodType>(
  request: Request,
  schema: S,
): Promise<z.infer<S>> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    throw new MockHttpError(apiError('VALIDATION_FAILED', 'Body must be JSON.'));
  }
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw new MockHttpError(apiError('VALIDATION_FAILED', 'Invalid request.', parsed.error.issues));
  }
  return parsed.data;
}

export function readQuery<S extends z.ZodType>(request: Request, schema: S): z.infer<S> {
  const params = Object.fromEntries(new URL(request.url).searchParams);
  const parsed = schema.safeParse(params);
  if (!parsed.success) {
    throw new MockHttpError(apiError('VALIDATION_FAILED', 'Invalid query.', parsed.error.issues));
  }
  return parsed.data;
}

export function requireSession(request: Request): void {
  if (request.headers.get('authorization') !== `Bearer ${MOCK_SESSION}`) {
    throw new MockHttpError(apiError('UNAUTHENTICATED', 'Sign in to continue.'));
  }
}

export function requireIdempotencyKey(request: Request): string {
  const key = request.headers.get('idempotency-key');
  if (!key || key.length < 8 || key.length > 100) {
    throw new MockHttpError(apiError('VALIDATION_FAILED', 'Idempotency-Key header is required.'));
  }
  return key;
}

/**
 * Wraps a resolver so helper errors become API error responses and every
 * response body is checked against its contract before it leaves the mock.
 */
export function respond<S extends z.ZodType>(schema: S, body: z.infer<S>, status = 200): Response {
  return HttpResponse.json(schema.parse(body) as never, { status });
}

export interface ResolverInfo {
  request: Request;
  params: PathParams;
}

export function guard(
  resolver: (info: ResolverInfo) => Response | Promise<Response>,
): (info: ResolverInfo) => Promise<Response> {
  return async (info) => {
    try {
      return await resolver(info);
    } catch (error) {
      if (error instanceof MockHttpError) return error.response;
      throw error;
    }
  };
}
