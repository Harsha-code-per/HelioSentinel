/**
 * Hook persisting user alert threshold preferences in localStorage and checking live conditions.
 * Validates stored JSON with NotificationPreferencesSchema so corrupt storage never crashes UI.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useCallback, useState } from 'react';
import {
  NotificationPreferencesSchema,
  type NotificationPreferences,
} from '../../shared/schemas/alert-analysis.js';
import type { SpaceWeatherSnapshot } from '../../shared/schemas/space-weather.js';
import { logClientWarn } from '../lib/logger.js';

const STORAGE_KEY = 'heliosentinel.alert_prefs.v1';

const DEFAULT_PREFS: NotificationPreferences = {
  enabled: true,
  minGScale: 1,
  minRScale: 1,
  minSScale: 1,
  minKp: 5,
};

function readStoredPrefs(): NotificationPreferences {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_PREFS;
    }
    const parsed = NotificationPreferencesSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : DEFAULT_PREFS;
  } catch (error) {
    logClientWarn('Unable to read saved alert preferences', error);
    return DEFAULT_PREFS;
  }
}

function checkScaleMatch(label: string, current: number, min: number): string | null {
  if (current > 0 && current >= min) {
    return `${label}${String(current)} ≥ ${label}${String(min)}`;
  }
  return null;
}

/** Evaluate whether current observed conditions meet or exceed the user's alert thresholds. */
export function evaluatePreferenceMatches(
  prefs: NotificationPreferences,
  snapshot: SpaceWeatherSnapshot,
): string[] {
  if (!prefs.enabled) {
    return [];
  }
  const candidates = [
    checkScaleMatch('Geomagnetic G', snapshot.currentScales.g.scale, prefs.minGScale),
    checkScaleMatch('Radio Blackout R', snapshot.currentScales.r.scale, prefs.minRScale),
    checkScaleMatch('Radiation Storm S', snapshot.currentScales.s.scale, prefs.minSScale),
  ].filter((item): item is string => item !== null);

  if (snapshot.latestKp !== null && snapshot.latestKp >= prefs.minKp) {
    candidates.push(`Planetary Kp ${snapshot.latestKp.toFixed(1)} ≥ ${prefs.minKp.toFixed(1)}`);
  }
  return candidates;
}

/** Persist and update space-weather alert notification threshold preferences. */
export function useNotificationPreferences(): {
  prefs: NotificationPreferences;
  updatePrefs: (patch: Partial<NotificationPreferences>) => void;
} {
  const [prefs, setPrefs] = useState<NotificationPreferences>(readStoredPrefs);

  const updatePrefs = useCallback((patch: Partial<NotificationPreferences>) => {
    setPrefs((previous) => {
      const next = NotificationPreferencesSchema.parse({ ...previous, ...patch });
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch (error) {
        logClientWarn('Unable to persist alert preferences', error);
      }
      return next;
    });
  }, []);

  return { prefs, updatePrefs };
}
