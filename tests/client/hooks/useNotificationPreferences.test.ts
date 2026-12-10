import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import {
  evaluatePreferenceMatches,
  useNotificationPreferences,
} from '../../../src/client/hooks/useNotificationPreferences.js';
import { FixtureSpaceWeatherProvider } from '../../../src/server/features/space-weather/providers/fixture.js';

describe('evaluatePreferenceMatches and useNotificationPreferences', () => {
  it('matches active NOAA scales or Kp against saved thresholds', async () => {
    const snap = await new FixtureSpaceWeatherProvider().getSnapshot();
    const quietMatches = evaluatePreferenceMatches(
      { enabled: true, minGScale: 1, minRScale: 1, minSScale: 1, minKp: 5 },
      snap,
    );
    expect(quietMatches).toEqual([]);

    const activeSnap = {
      ...snap,
      latestKp: 6,
      currentScales: {
        ...snap.currentScales,
        g: { scale: 2, text: 'moderate', minorProb: null, majorProb: null },
      },
    };
    const activeMatches = evaluatePreferenceMatches(
      { enabled: true, minGScale: 1, minRScale: 1, minSScale: 1, minKp: 5 },
      activeSnap,
    );
    expect(activeMatches).toHaveLength(2);
    expect(
      evaluatePreferenceMatches(
        { enabled: false, minGScale: 1, minRScale: 1, minSScale: 1, minKp: 5 },
        activeSnap,
      ),
    ).toEqual([]);

    expect(
      evaluatePreferenceMatches(
        { enabled: true, minGScale: 1, minRScale: 1, minSScale: 1, minKp: 5 },
        { ...snap, latestKp: null },
      ),
    ).toEqual([]);
  });

  it('handles corrupt localStorage gracefully without crashing', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    window.localStorage.setItem('heliosentinel.alert_prefs.v1', '{invalid-json');
    const { result } = renderHook(() => useNotificationPreferences());
    expect(result.current.prefs.enabled).toBe(true);
    expect(warnSpy).toHaveBeenCalled();

    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded');
    });
    act(() => {
      result.current.updatePrefs({ minKp: 6 });
    });
    expect(result.current.prefs.minKp).toBe(6);
    vi.restoreAllMocks();
  });
});
