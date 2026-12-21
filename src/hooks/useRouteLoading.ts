import { useEffect, useRef, useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { usePathname } from 'expo-router';

/** Wait before showing the loader, so fast loads never flash it. */
export const ROUTE_LOADER_DELAY_MS = 150;
/** Longest time: after this the screen's own skeletons take over. */
export const ROUTE_LOADER_MAX_MS = 1500;

/**
 * True after a screen change only while that screen is loading data it has never had.
 * Screens with cached data (TanStack Query) open instantly, with no loader; background
 * refreshes don't show it either. Never blocks touches: it only drives an overlay.
 */
export function useRouteLoading(): boolean {
  const pathname = usePathname();
  const loadingFresh = useIsFetching({ predicate: (q) => q.state.data === undefined });
  const [armed, setArmed] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const reset = setTimeout(() => setArmed(false), 0);
    const arm = setTimeout(() => setArmed(true), ROUTE_LOADER_DELAY_MS);
    const disarm = setTimeout(() => setArmed(false), ROUTE_LOADER_MAX_MS);
    return () => {
      clearTimeout(reset);
      clearTimeout(arm);
      clearTimeout(disarm);
    };
  }, [pathname]);

  return armed && loadingFresh > 0;
}
