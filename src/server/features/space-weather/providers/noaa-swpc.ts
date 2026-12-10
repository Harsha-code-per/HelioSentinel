/**
 * Live NOAA Space Weather Prediction Center (SWPC) provider using parallel timeout-bounded fetches.
 * Aggregates scales, alerts, solar wind speed/IMF, GOES X-ray flares, and Kp timeline,
 * representing missing optional feeds explicitly as null instead of masking them as 0.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { SpaceWeatherSnapshot } from '../../../../shared/schemas/space-weather.js';
import { SERVER_LIMITS } from '../../../config/limits.js';
import { fetchJsonWithTimeout } from '../../../lib/fetch-json.js';
import { logger } from '../../../lib/logger.js';
import type { SpaceWeatherProvider } from '../../../types/ports.js';
import { parseKpTimeline, parseNoaaAlerts, parseNoaaScales } from './parsers.js';

const SWPC_URLS = {
  SCALES: 'https://services.swpc.noaa.gov/products/noaa-scales.json',
  ALERTS: 'https://services.swpc.noaa.gov/products/alerts.json',
  SOLAR_WIND: 'https://services.swpc.noaa.gov/products/summary/solar-wind-speed.json',
  MAG_FIELD: 'https://services.swpc.noaa.gov/products/summary/solar-wind-mag-field.json',
  XRAY_FLARE: 'https://services.swpc.noaa.gov/json/goes/primary/xray-flares-latest.json',
  KP_INDEX: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
} as const;

function firstObject(raw: unknown): Record<string, unknown> {
  if (Array.isArray(raw) && raw.length > 0 && typeof raw[0] === 'object' && raw[0] !== null) {
    return raw[0] as Record<string, unknown>;
  }
  return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
}

function optionalNonNegative(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? Math.max(0, num) : null;
}

function optionalSigned(value: unknown): number | null {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}

async function fetchOptionalFeed(url: string, label: string): Promise<unknown> {
  try {
    return await fetchJsonWithTimeout(url, SERVER_LIMITS.UPSTREAM_FETCH_TIMEOUT_MS);
  } catch (error) {
    logger.warn('Optional NOAA auxiliary feed degraded', {
      feed: label,
      reason: error instanceof Error ? error.message : 'fetch_failed',
    });
    return null;
  }
}

interface RawFeedBundle {
  readonly windRaw: unknown;
  readonly magRaw: unknown;
  readonly flareRaw: unknown;
  readonly kpRaw: unknown;
  readonly scales: ReturnType<typeof parseNoaaScales>;
  readonly kpTimeline: ReturnType<typeof parseKpTimeline>;
  readonly alerts: ReturnType<typeof parseNoaaAlerts>;
}

function extractAuxiliaryMetrics(bundle: RawFeedBundle) {
  const wind = firstObject(bundle.windRaw);
  const mag = firstObject(bundle.magRaw);
  const flare = firstObject(bundle.flareRaw);
  const solarWindSpeedKms = bundle.windRaw === null ? null : optionalNonNegative(wind.proton_speed);
  const bzGsmNt = bundle.magRaw === null ? null : optionalSigned(mag.bz_gsm);
  const btNt = bundle.magRaw === null ? null : optionalNonNegative(mag.bt);
  const latestKp = bundle.kpTimeline.at(-1)?.kp ?? null;
  const flareMissing = bundle.flareRaw === null || typeof flare.current_class !== 'string';
  return { wind, mag, flare, solarWindSpeedKms, bzGsmNt, btNt, latestKp, flareMissing };
}

function buildSnapshotFromFeeds(bundle: RawFeedBundle): SpaceWeatherSnapshot {
  const metrics = extractAuxiliaryMetrics(bundle);
  return {
    observedAtUtc: bundle.scales.observedAtUtc,
    solarWindSpeedKms: metrics.solarWindSpeedKms,
    bzGsmNt: metrics.bzGsmNt,
    btNt: metrics.btNt,
    latestFlareClass: resolveFlareField(metrics.flare.current_class, metrics.flareMissing),
    latestFlareMaxClass: resolveFlareField(metrics.flare.max_class, metrics.flareMissing),
    latestFlareTimeUtc:
      typeof metrics.flare.time_tag === 'string'
        ? metrics.flare.time_tag
        : bundle.scales.observedAtUtc,
    latestKp: metrics.latestKp,
    currentScales: bundle.scales.currentScales,
    forecastDays: bundle.scales.forecastDays,
    alerts: bundle.alerts,
    kpTimeline: bundle.kpTimeline,
    degradedFeeds: collectDegradedFeeds({
      windMissing: metrics.solarWindSpeedKms === null,
      magMissing: metrics.bzGsmNt === null || metrics.btNt === null,
      flareMissing: metrics.flareMissing,
      kpMissing: metrics.latestKp === null,
    }),
    dataMode: 'live',
    sources: [
      'NOAA Space Weather Prediction Center (services.swpc.noaa.gov)',
      'NOAA GOES Primary X-Ray Sensor',
    ],
  };
}

export class NoaaSwpcProvider implements SpaceWeatherProvider {
  readonly name = 'live-noaa-swpc';

  /** Fetch live NOAA SWPC feeds in parallel and normalize them into a SpaceWeatherSnapshot. */
  async getSnapshot(): Promise<SpaceWeatherSnapshot> {
    const [scalesRaw, alertsRaw, windRaw, magRaw, flareRaw, kpRaw] = await Promise.all([
      fetchJsonWithTimeout(SWPC_URLS.SCALES, SERVER_LIMITS.UPSTREAM_FETCH_TIMEOUT_MS),
      fetchJsonWithTimeout(SWPC_URLS.ALERTS, SERVER_LIMITS.UPSTREAM_FETCH_TIMEOUT_MS),
      fetchOptionalFeed(SWPC_URLS.SOLAR_WIND, 'solar-wind-speed'),
      fetchOptionalFeed(SWPC_URLS.MAG_FIELD, 'solar-wind-mag-field'),
      fetchOptionalFeed(SWPC_URLS.XRAY_FLARE, 'goes-xray-flares'),
      fetchOptionalFeed(SWPC_URLS.KP_INDEX, 'kp-index'),
    ]);

    return buildSnapshotFromFeeds({
      windRaw,
      magRaw,
      flareRaw,
      kpRaw,
      scales: parseNoaaScales(scalesRaw),
      kpTimeline: parseKpTimeline(kpRaw, SERVER_LIMITS.MAX_KP_TIMELINE_POINTS),
      alerts: parseNoaaAlerts(alertsRaw, SERVER_LIMITS.MAX_ALERTS_RETURNED),
    });
  }
}

function resolveFlareField(raw: unknown, feedMissing: boolean): string {
  if (typeof raw === 'string' && raw.trim().length > 0) {
    return raw;
  }
  return feedMissing ? 'Unavailable' : 'A0.0';
}

function collectDegradedFeeds(flags: {
  readonly windMissing: boolean;
  readonly magMissing: boolean;
  readonly flareMissing: boolean;
  readonly kpMissing: boolean;
}): string[] {
  const missing: string[] = [];
  if (flags.windMissing) missing.push('solar-wind-speed');
  if (flags.magMissing) missing.push('solar-wind-mag-field');
  if (flags.flareMissing) missing.push('goes-xray-flares');
  if (flags.kpMissing) missing.push('kp-index');
  return missing;
}
