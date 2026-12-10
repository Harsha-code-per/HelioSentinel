/**
 * Shared space-weather domain constants and telemetry thresholds.
 * Single source of truth imported by server engines, API validation, and client UI gauges.
 * @see PROBLEM_ALIGNMENT.md
 */

export const SUPPORTED_LANGUAGES = ['en', 'hi'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const AUDIENCE_CONTEXTS = ['student', 'educator', 'astronomer', 'navigator'] as const;
export type AudienceContext = (typeof AUDIENCE_CONTEXTS)[number];

export const TECH_SYSTEM_KEYS = [
  'hf_radio',
  'gps_navigation',
  'satellites',
  'power_grids',
] as const;
export type TechSystemKey = (typeof TECH_SYSTEM_KEYS)[number];

export const PROVENANCE_TAGS = ['observed', 'official_forecast', 'simplified_summary'] as const;

export const IMPACT_LEVELS = ['nominal', 'watch', 'caution', 'elevated'] as const;
export type ImpactLevel = (typeof IMPACT_LEVELS)[number];

export const SPACE_WEATHER_THRESHOLDS = {
  KP_QUIET_MAX: 3.5,
  KP_UNSETTLED_MAX: 4.5,
  KP_MODERATE_STORM_MIN: 6,
  KP_STRONG_STORM_MIN: 7,
  SOLAR_WIND_NORMAL_MAX_KMS: 450,
  SOLAR_WIND_ELEVATED_KMS: 550,
  SOLAR_WIND_FAST_KMS: 700,
  BZ_SOUTH_WATCH_NT: -5,
  BZ_SOUTH_STORM_NT: -10,
  AURORA_BASE_LATITUDE_DEG: 67,
  AURORA_DEG_PER_KP: 2.2,
  MIN_AURORA_LATITUDE_DEG: 35,
} as const;
