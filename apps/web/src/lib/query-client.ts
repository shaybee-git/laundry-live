import { QueryClient } from '@tanstack/react-query';
import { ApiError } from '@dhulai/api-client';

/** One cache per browser tab. Client errors (4xx) are not retried. */
export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < 2,
      },
    },
  });
}
