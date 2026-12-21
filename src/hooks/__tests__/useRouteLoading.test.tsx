import { act, renderHook } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { usePathname } from 'expo-router';
import { ROUTE_LOADER_MAX_MS, ROUTE_LOADER_MIN_MS, useRouteLoading } from '../useRouteLoading';

const pathname = usePathname as jest.Mock;

async function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const hook = await renderHook(() => useRouteLoading(), { wrapper });
  return { client, ...hook };
}

describe('useRouteLoading', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    pathname.mockReturnValue('/home');
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays hidden on the first screen and shows briefly after a navigation', async () => {
    const { result, rerender } = await setup();
    expect(result.current).toBe(false);
    pathname.mockReturnValue('/profile');
    await rerender({});
    await act(() => jest.advanceTimersByTime(1));
    expect(result.current).toBe(true);
    await act(() => jest.advanceTimersByTime(ROUTE_LOADER_MIN_MS));
    expect(result.current).toBe(false);
  });

  it('waits for the new screen data, but never longer than the cap', async () => {
    const { result, rerender, client } = await setup();
    void client.prefetchQuery({ queryKey: ['slow'], queryFn: () => new Promise(() => {}) });
    pathname.mockReturnValue('/transactions/tx-1');
    await rerender({});
    await act(() => jest.advanceTimersByTime(ROUTE_LOADER_MIN_MS + 10));
    expect(result.current).toBe(true);
    await act(() => jest.advanceTimersByTime(ROUTE_LOADER_MAX_MS));
    expect(result.current).toBe(false);
  });
});
