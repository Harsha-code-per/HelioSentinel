/**
 * Lightweight client route hook handling '/' (landing) and '/observatory' (dashboard) via History API.
 * Tracks navigation count so mounted target views can focus #main cleanly after lazy loading.
 * @see EFFICIENCY.md
 */
import { useCallback, useEffect, useState } from 'react';

export type AppRoute = 'landing' | 'observatory';

interface RouteState {
  readonly route: AppRoute;
  readonly exampleId: string | null;
  readonly navCount: number;
}

function readRouteFromLocation(navCount = 0): RouteState {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const exampleId = params.get('example');
  const route: AppRoute = path.startsWith('/observatory') ? 'observatory' : 'landing';
  return { route, exampleId, navCount };
}

/** Manage client navigation between landing and observatory without a heavy router dependency. */
export function useRoute(): RouteState & {
  navigate: (nextRoute: AppRoute, nextExampleId?: string) => void;
} {
  const [state, setState] = useState<RouteState>(() => readRouteFromLocation(0));

  useEffect(() => {
    const onPopState = () => {
      setState((prev) => readRouteFromLocation(prev.navCount + 1));
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, nextExampleId?: string) => {
    const base = nextRoute === 'observatory' ? '/observatory' : '/';
    const url = nextExampleId ? `${base}?example=${encodeURIComponent(nextExampleId)}` : base;
    window.history.pushState(null, '', url);
    setState((prev) => ({
      route: nextRoute,
      exampleId: nextExampleId ?? null,
      navCount: prev.navCount + 1,
    }));
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { ...state, navigate };
}
