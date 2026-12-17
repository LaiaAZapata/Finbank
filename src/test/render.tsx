import type { ReactElement } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LocalBankRepository } from '@/data/local/LocalBankRepository';
import { MockBank } from '@/data/local/mockBank';
import { createMockDb } from '@/data/mocks';
import type { BankRepository } from '@/domain';
import { RepositoryProvider } from '@/state/RepositoryContext';
import { ThemeProvider } from '@/theme';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

/** Fresh in-memory repository with no latency, so tests are fast and isolated. */
export function makeRepository(opts: { failureRate?: number } = {}) {
  const bank = new MockBank(createMockDb(new Date(2026, 11, 17)));
  return { bank, repository: new LocalBankRepository({ bank, latency: [0, 0], failureRate: opts.failureRate ?? 0 }) };
}

export async function renderWithProviders(ui: ReactElement, { repository = makeRepository().repository }: { repository?: BankRepository } = {}) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { retry: false, gcTime: Infinity } } });
  const result = await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <RepositoryProvider repository={repository}>
        <QueryClientProvider client={client}>
          <ThemeProvider forced="light">{ui}</ThemeProvider>
        </QueryClientProvider>
      </RepositoryProvider>
    </SafeAreaProvider>,
  );
  return { ...result, client, repository };
}
