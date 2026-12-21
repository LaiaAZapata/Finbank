import { QueryClient } from '@tanstack/react-query';
import { toAppError } from '@/data/errors';

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Data stays fresh for 5 min and cached for 30 min: going back to a screen shows it instantly.
        // Transfers invalidate balances and movements, so they never go stale after sending money.
        staleTime: 5 * 60_000,
        gcTime: 30 * 60_000,
        retry: (count, error) => toAppError(error).retryable && count < 2,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  });
}
