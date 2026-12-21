import { useEffect, useRef, useState } from 'react';
import { useIsFetching } from '@tanstack/react-query';
import { usePathname } from 'expo-router';

/** Shortest time the loader stays up, so it reads as a transition instead of a flicker. */
export const ROUTE_LOADER_MIN_MS = 450;
/** Longest time: after this the screen's own skeletons take over. */
export const ROUTE_LOADER_MAX_MS = 1500;

/**
 * True for a moment after every screen change, and while the new screen is still
 * fetching data (up to a cap). Never blocks touches: it only drives an overlay.
 */
export function useRouteLoading(): boolean {
  const pathname = usePathname();
  const fetching = useIsFetching();
  const [active, setActive] = useState(false);
  const [minElapsed, setMinElapsed] = useState(true);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const start = setTimeout(() => {
      setActive(true);
      setMinElapsed(false);
    }, 0);
    const min = setTimeout(() => setMinElapsed(true), ROUTE_LOADER_MIN_MS);
    const max = setTimeout(() => setActive(false), ROUTE_LOADER_MAX_MS);
    return () => {
      clearTimeout(start);
      clearTimeout(min);
      clearTimeout(max);
    };
  }, [pathname]);

  return active && (!minElapsed || fetching > 0);
}
