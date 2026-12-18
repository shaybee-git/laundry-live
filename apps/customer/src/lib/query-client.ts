import { ApiError } from '@dhulai/api-client';
import { QueryClient } from '@tanstack/react-query';

/** Never retry what will fail again (4xx); retry network blips twice with backoff. */
const shouldRetry = (failureCount: number, error: unknown) =>
  failureCount < 2 && !(error instanceof ApiError && error.status >= 400 && error.status < 500);

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: shouldRetry },
    mutations: { retry: false },
  },
});
