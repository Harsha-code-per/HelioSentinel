/**
 * State-machine hook fetching and refreshing NOAA SWPC telemetry via /api/space-weather.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useCallback, useEffect, useState } from 'react';
import type { SpaceWeatherSnapshot } from '../../shared/schemas/space-weather.js';
import { fetchSpaceWeatherSnapshot } from '../lib/api.js';

export type SpaceWeatherState =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly snapshot: SpaceWeatherSnapshot }
  | { readonly status: 'error'; readonly message: string };

/** Load and refresh the space-weather snapshot as a discriminated union state machine. */
export function useSpaceWeather(): {
  state: SpaceWeatherState;
  refresh: () => void;
} {
  const [state, setState] = useState<SpaceWeatherState>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const snapshot = await fetchSpaceWeatherSnapshot();
      setState({ status: 'ready', snapshot });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to load NOAA telemetry right now.';
      setState({ status: 'error', message });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return {
    state,
    refresh: () => {
      void load();
    },
  };
}
