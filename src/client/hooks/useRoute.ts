/**
 * Lightweight client route hook handling '/' (landing) and '/observatory' (dashboard) via History API.
 * Preserves optional example query param so hero shortcuts pre-load an example alert.
 * @see EFFICIENCY.md
 */
import { useCallback, useEffect, useState } from 'react';

export type AppRoute = 'landing' | 'observatory';

function readRouteFromLocation(): { route: AppRoute; exampleId: string | null } {
  const path = window.location.pathname;
  const params = new URLSearchParams(window.location.search);
  const exampleId = params.get('example');
  const route: AppRoute = path.startsWith('/observatory') ? 'observatory' : 'landing';
  return { route, exampleId };
}

/** Manage client navigation between landing and observatory without a heavy router dependency. */
export function useRoute(): {
  route: AppRoute;
  exampleId: string | null;
  navigate: (nextRoute: AppRoute, nextExampleId?: string) => void;
} {
  const [state, setState] = useState(readRouteFromLocation);

  useEffect(() => {
    const onPopState = () => {
      setState(readRouteFromLocation());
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
    setState({ route: nextRoute, exampleId: nextExampleId ?? null });
    const main = document.getElementById('main');
    if (main) {
      main.focus();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return { route: state.route, exampleId: state.exampleId, navigate };
}
