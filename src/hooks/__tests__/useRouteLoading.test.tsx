import { act, renderHook } from '@testing-library/react-native';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { usePathname } from 'expo-router';
import { ROUTE_LOADER_DELAY_MS, ROUTE_LOADER_MAX_MS, useRouteLoading } from '../useRouteLoading';

const pathname = usePathname as jest.Mock;
const never = () => new Promise<never>(() => {});

async function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const wrapper = ({ children }: { children: ReactNode }) => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  const hook = await renderHook(() => useRouteLoading(), { wrapper });
  return { client, ...hook };
}

async function navigate(rerender: (props: object) => Promise<void> | void, to: string) {
  pathname.mockReturnValue(to);
  await rerender({});
  await act(() => jest.advanceTimersByTime(ROUTE_LOADER_DELAY_MS + 1));
}

describe('useRouteLoading', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    pathname.mockReturnValue('/home');
  });
  afterEach(() => {
    jest.useRealTimers();
  });

  it('stays hidden when the new screen has nothing to load', async () => {
    const { result, rerender } = await setup();
    await navigate(rerender, '/profile');
    expect(result.current).toBe(false);
  });

  it('shows while a screen loads data it never had, up to the cap', async () => {
    const { result, rerender, client } = await setup();
    void client.prefetchQuery({ queryKey: ['tx', '1'], queryFn: never });
    await navigate(rerender, '/transactions/tx-1');
    expect(result.current).toBe(true);
    await act(() => jest.advanceTimersByTime(ROUTE_LOADER_MAX_MS));
    expect(result.current).toBe(false);
  });

  it('stays hidden for cached screens, even while they refresh in the background', async () => {
    const { result, rerender, client } = await setup();
    client.setQueryData(['accounts'], [{ id: 'acc-1' }]);
    void client.fetchQuery({ queryKey: ['accounts'], queryFn: never, staleTime: 0 });
    await navigate(rerender, '/home');
    await navigate(rerender, '/products');
    expect(result.current).toBe(false);
  });
});
