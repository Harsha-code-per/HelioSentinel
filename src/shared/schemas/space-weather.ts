/**
 * Zod contracts for NOAA SWPC telemetry, forecasts, alerts, and 24-hour Kp timelines.
 * Single source of truth: server providers, API payloads, and React components infer types here.
 * @see CODE_QUALITY.md
 */
import { z } from 'zod';
import { PROVENANCE_TAGS } from '../constants/space-weather.js';

z.config({ jitless: true });

const ProvenanceTagSchema = z.enum(PROVENANCE_TAGS);

export const NoaaScaleEntrySchema = z.object({
  scale: z.number().int().min(0).max(5),
  text: z.string(),
  minorProb: z.number().int().min(0).max(100).nullable(),
  majorProb: z.number().int().min(0).max(100).nullable(),
});
export type NoaaScaleEntry = z.infer<typeof NoaaScaleEntrySchema>;

export const ForecastDaySchema = z.object({
  dateStamp: z.string(),
  r: NoaaScaleEntrySchema,
  s: NoaaScaleEntrySchema,
  g: NoaaScaleEntrySchema,
});
export type ForecastDay = z.infer<typeof ForecastDaySchema>;

export const SpaceWeatherAlertItemSchema = z.object({
  id: z.string(),
  productId: z.string(),
  issuedAtUtc: z.string(),
  source: z.string(),
  title: z.string(),
  rawMessage: z.string(),
  category: z.enum([
    'radio_blackout',
    'radiation_storm',
    'geomagnetic_storm',
    'electron_flux',
    'summary',
  ]),
  severityScale: z.string(),
  provenance: ProvenanceTagSchema,
});
export type SpaceWeatherAlertItem = z.infer<typeof SpaceWeatherAlertItemSchema>;

export const KpTimelinePointSchema = z.object({
  timeTag: z.string(),
  kp: z.number().min(0).max(9),
  aRunning: z.number().min(0),
  stationCount: z.number().int().min(0),
});
export type KpTimelinePoint = z.infer<typeof KpTimelinePointSchema>;

export const SpaceWeatherSnapshotSchema = z.object({
  observedAtUtc: z.string(),
  solarWindSpeedKms: z.number().min(0).nullable(),
  bzGsmNt: z.number().nullable(),
  btNt: z.number().min(0).nullable(),
  latestFlareClass: z.string(),
  latestFlareMaxClass: z.string(),
  latestFlareTimeUtc: z.string(),
  latestKp: z.number().min(0).max(9).nullable(),
  currentScales: z.object({
    r: NoaaScaleEntrySchema,
    s: NoaaScaleEntrySchema,
    g: NoaaScaleEntrySchema,
  }),
  forecastDays: z.array(ForecastDaySchema),
  alerts: z.array(SpaceWeatherAlertItemSchema),
  kpTimeline: z.array(KpTimelinePointSchema),
  degradedFeeds: z.array(z.string()).default([]),
  dataMode: z.enum(['live', 'cached', 'fixture']),
  sources: z.array(z.string()),
});
export type SpaceWeatherSnapshot = z.infer<typeof SpaceWeatherSnapshotSchema>;
