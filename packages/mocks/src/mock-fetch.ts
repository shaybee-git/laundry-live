import './runtime-shims';
import { getResponse } from 'msw';
import { handlers } from './handlers';
import { apiError } from './lib/http';

export interface MockOptions {
  /** Extra delay per request, picked between min and max (ms). */
  latency: { min: number; max: number };
  /** 0–1: share of requests that fail with a 500, to try error states. */
  failureRate: number;
}

export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  latency: { min: 250, max: 650 },
  failureRate: 0,
};

let options: MockOptions = DEFAULT_MOCK_OPTIONS;

/** Change latency or failures while the app runs (the dev tools screen does this). */
export function setMockOptions(next: Partial<MockOptions>): void {
  options = { ...options, ...next };
}

export const getMockOptions = (): MockOptions => options;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * A `fetch` that answers from the MSW handlers inside the app, without a
 * network or a service worker. React Native has no service worker, so the
 * mobile apps use this; the website can register MSW's worker instead.
 */
export async function mockFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const request = new Request(input, init);
  const { min, max } = options.latency;
  await sleep(min + Math.random() * Math.max(0, max - min));
  if (options.failureRate > 0 && Math.random() < options.failureRate) {
    return apiError('INTERNAL', 'Simulated server error.');
  }
  const response = await getResponse(handlers, request);
  return (
    response ??
    apiError('NOT_FOUND', `No mock for ${request.method} ${new URL(request.url).pathname}.`)
  );
}
