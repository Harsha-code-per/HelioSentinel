/**
 * Live NOAA Space Weather Prediction Center (SWPC) provider using parallel timeout-bounded fetches.
 * Aggregates scales, alerts, solar wind speed/IMF, GOES X-ray flares, and Kp timeline.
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

function safeNonNegative(value: unknown, fallback = 0): number {
  const num = Number(value ?? fallback);
  return Number.isFinite(num) ? Math.max(0, num) : fallback;
}

function safeSigned(value: unknown, fallback = 0): number {
  const num = Number(value ?? fallback);
  return Number.isFinite(num) ? num : fallback;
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

    const scales = parseNoaaScales(scalesRaw);
    const kpTimeline = parseKpTimeline(kpRaw, SERVER_LIMITS.MAX_KP_TIMELINE_POINTS);
    const wind = firstObject(windRaw);
    const mag = firstObject(magRaw);
    const flare = firstObject(flareRaw);

    return {
      observedAtUtc: scales.observedAtUtc,
      solarWindSpeedKms: safeNonNegative(wind.proton_speed),
      bzGsmNt: safeSigned(mag.bz_gsm),
      btNt: safeNonNegative(mag.bt),
      latestFlareClass: typeof flare.current_class === 'string' ? flare.current_class : 'A0.0',
      latestFlareMaxClass: typeof flare.max_class === 'string' ? flare.max_class : 'A0.0',
      latestFlareTimeUtc:
        typeof flare.time_tag === 'string' ? flare.time_tag : scales.observedAtUtc,
      latestKp: kpTimeline.at(-1)?.kp ?? 0,
      currentScales: scales.currentScales,
      forecastDays: scales.forecastDays,
      alerts: parseNoaaAlerts(alertsRaw, SERVER_LIMITS.MAX_ALERTS_RETURNED),
      kpTimeline,
      dataMode: 'live',
      sources: [
        'NOAA Space Weather Prediction Center (services.swpc.noaa.gov)',
        'NOAA GOES Primary X-Ray Sensor',
      ],
    };
  }
}
