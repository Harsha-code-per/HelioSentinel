/**
 * Pure system-level impact evaluation mapping parsed NOAA scales, Kp, and solar wind
 * to cautious guidance tiers across everyday technologies.
 * @see PROBLEM_ALIGNMENT.md
 */
import {
  SPACE_WEATHER_THRESHOLDS,
  TECH_SYSTEM_KEYS,
  type ImpactLevel,
  type Language,
  type TechSystemKey,
} from '../../../shared/constants/space-weather.js';
import type { SystemImpact } from '../../../shared/schemas/alert-analysis.js';
import type { ParsedSignals } from './engine.js';
import { SYSTEM_IMPACT_COPY } from './impact-table.js';

function scaleToImpactLevel(value: number): ImpactLevel {
  if (value >= 3) return 'elevated';
  if (value === 2) return 'caution';
  if (value === 1) return 'watch';
  return 'nominal';
}

function kpToTier(kp: number): number {
  if (kp >= 7) return 3;
  if (kp >= 5) return 2;
  return kp >= 4 ? 1 : 0;
}

function solarWindToTier(speedKms: number): number {
  if (speedKms >= SPACE_WEATHER_THRESHOLDS.SOLAR_WIND_FAST_KMS) return 2;
  return speedKms >= SPACE_WEATHER_THRESHOLDS.SOLAR_WIND_ELEVATED_KMS ? 1 : 0;
}

function resolveSystemLevel(system: TechSystemKey, signals: ParsedSignals): ImpactLevel {
  const windTier = solarWindToTier(signals.solarWindKms);
  if (system === 'hf_radio') {
    return scaleToImpactLevel(
      Math.max(signals.rScale, signals.sScale, signals.gScale >= 3 ? 2 : 0),
    );
  }
  if (system === 'gps_navigation') {
    return scaleToImpactLevel(
      Math.max(signals.gScale, kpToTier(signals.kpEstimate), windTier, signals.rScale >= 3 ? 1 : 0),
    );
  }
  if (system === 'satellites') {
    return scaleToImpactLevel(
      Math.max(signals.sScale, signals.gScale, windTier, signals.mentionsElectronFlux ? 1 : 0),
    );
  }
  return scaleToImpactLevel(signals.gScale >= 4 ? 3 : signals.gScale);
}

function buildConfidenceNote(level: ImpactLevel, isForecast: boolean, language: Language): string {
  if (level === 'nominal') {
    return language === 'hi'
      ? 'आधिकारिक NOAA पैमाने के अनुसार सामान्य स्थिति।'
      : 'Baseline confidence from NOAA R/S/G thresholds.';
  }
  if (isForecast) {
    return language === 'hi'
      ? 'पूर्वानुमान/निगरानी आधारित सावधानी (निश्चित नहीं)।'
      : 'Forecast watch only — not a confirmed local outage.';
  }
  return language === 'hi'
    ? 'प्रेक्षित अंतरिक्ष मौसम स्तर के अनुसार संभावित प्रभाव।'
    : 'Cautious possibility based on observed NOAA scale.';
}

/** Compute deterministic, cautious technology impacts across the four everyday systems. */
export function evaluateSystemImpacts(signals: ParsedSignals, language: Language): SystemImpact[] {
  return TECH_SYSTEM_KEYS.map((system) => {
    const level = resolveSystemLevel(system, signals);
    return {
      system,
      level,
      summary: SYSTEM_IMPACT_COPY[system][level][language],
      confidenceNote: buildConfidenceNote(level, signals.isForecastOrWatch, language),
    };
  });
}
