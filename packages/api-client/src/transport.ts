import { ApiErrorBody, type ApiErrorCode, IDEMPOTENCY_HEADER } from '@dhulai/contracts';
import type { z } from 'zod';

/** How the client reaches the API. Only this changes between mocks and the real API. */
export interface ApiTransport {
  baseUrl: string;
  fetch: (input: string, init: RequestInit) => Promise<Response>;
  /** `Bearer …` for signed-in requests, or null for a guest. */
  getAuthorization: () => string | null;
  /** Called on 401 so the app can drop its session and ask the user to sign in. */
  onUnauthenticated?: () => void;
  timeoutMs?: number;
}

/** An error from the API, with its machine-readable code. */
export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode | 'NETWORK' | 'TIMEOUT' | 'BAD_RESPONSE',
    message: string,
    readonly status: number,
    readonly requestId: string | null = null,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export interface RequestOptions {
  body?: unknown;
  query?: Readonly<Record<string, string | number | undefined>>;
  /** Required by the API on checkout, payments, top-ups and tips. */
  idempotencyKey?: string;
}

/** A unique key per money-moving action, reused when the same action is retried. */
export function newIdempotencyKey(): string {
  const bytes = new Uint8Array(16);
  const cryptoApi = (
    globalThis as { crypto?: { getRandomValues?: (array: Uint8Array) => Uint8Array } }
  ).crypto;
  if (cryptoApi?.getRandomValues) cryptoApi.getRandomValues(bytes);
  else for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function createRequester(transport: ApiTransport) {
  return async function request<S extends z.ZodType>(
    schema: S,
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    options: RequestOptions = {},
  ): Promise<z.infer<S>> {
    const query = Object.entries(options.query ?? {}).filter(
      (entry): entry is [string, string | number] => entry[1] !== undefined,
    );
    const search = query.length
      ? `?${query.map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`).join('&')}`
      : '';
    const headers: Record<string, string> = { accept: 'application/json' };
    if (options.body !== undefined) headers['content-type'] = 'application/json';
    if (options.idempotencyKey) headers[IDEMPOTENCY_HEADER] = options.idempotencyKey;
    const authorization = transport.getAuthorization();
    if (authorization) headers.authorization = authorization;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), transport.timeoutMs ?? 15_000);
    let response: Response;
    try {
      response = await transport.fetch(`${transport.baseUrl}${path}${search}`, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: controller.signal,
      });
    } catch (error) {
      const timedOut = error instanceof Error && error.name === 'AbortError';
      throw new ApiError(
        timedOut ? 'TIMEOUT' : 'NETWORK',
        timedOut ? 'The request timed out.' : 'No connection.',
        0,
      );
    } finally {
      clearTimeout(timer);
    }

    if (response.status === 204) return schema.parse(undefined);
    const json: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const parsed = ApiErrorBody.safeParse(json);
      if (response.status === 401) transport.onUnauthenticated?.();
      if (parsed.success) {
        const { code, message, requestId } = parsed.data.error;
        throw new ApiError(code as ApiErrorCode, message, response.status, requestId);
      }
      throw new ApiError('BAD_RESPONSE', 'Unexpected error response.', response.status);
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success)
      throw new ApiError(
        'BAD_RESPONSE',
        'The response did not match its contract.',
        response.status,
      );
    return parsed.data;
  };
}

export type Requester = ReturnType<typeof createRequester>;
