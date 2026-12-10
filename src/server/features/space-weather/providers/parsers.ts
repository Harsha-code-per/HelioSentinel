/**
 * Pure parsers normalizing raw NOAA SWPC JSON feeds into validated SpaceWeatherSnapshot models.
 * Keeps external JSON schema variations isolated from the rest of the codebase (Adapter pattern).
 * @see CODE_QUALITY.md
 */
import type {
  ForecastDay,
  KpTimelinePoint,
  NoaaScaleEntry,
  SpaceWeatherAlertItem,
} from '../../../../shared/schemas/space-weather.js';

interface RawScaleSide {
  Scale?: string | null;
  Text?: string | null;
  MinorProb?: string | null;
  MajorProb?: string | null;
  Prob?: string | null;
}

interface RawScaleDay {
  DateStamp?: string;
  TimeStamp?: string;
  R?: RawScaleSide;
  S?: RawScaleSide;
  G?: RawScaleSide;
}

function parseIntOrNull(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const num = Number.parseInt(value, 10);
  return Number.isFinite(num) ? num : null;
}

function readScaleText(raw: RawScaleSide | undefined): string {
  const trimmed = raw?.Text?.trim();
  return trimmed && trimmed.length > 0 ? trimmed : 'none';
}

function normalizeScaleSide(raw: RawScaleSide | undefined): NoaaScaleEntry {
  const scaleNum = parseIntOrNull(raw?.Scale) ?? 0;
  return {
    scale: Math.max(0, Math.min(5, scaleNum)),
    text: readScaleText(raw),
    minorProb: parseIntOrNull(raw?.MinorProb ?? raw?.Prob),
    majorProb: parseIntOrNull(raw?.MajorProb),
  };
}

function extractDayScales(day: RawScaleDay | undefined): {
  r: NoaaScaleEntry;
  s: NoaaScaleEntry;
  g: NoaaScaleEntry;
} {
  return {
    r: normalizeScaleSide(day?.R),
    s: normalizeScaleSide(day?.S),
    g: normalizeScaleSide(day?.G),
  };
}

/** Parse NOAA's keyed noaa-scales.json dictionary into current scales and 3-day forecasts. */
export function parseNoaaScales(raw: unknown): {
  observedAtUtc: string;
  currentScales: { r: NoaaScaleEntry; s: NoaaScaleEntry; g: NoaaScaleEntry };
  forecastDays: ForecastDay[];
} {
  const record = (raw && typeof raw === 'object' ? raw : {}) as Record<string, RawScaleDay>;
  const day0 = record['0'];
  const observedAtUtc =
    day0?.DateStamp && day0.TimeStamp
      ? `${day0.DateStamp}T${day0.TimeStamp}Z`
      : new Date().toISOString();
  const currentScales = extractDayScales(day0);
  const forecastDays = ['1', '2', '3']
    .map((key) => record[key])
    .filter((day): day is RawScaleDay => Boolean(day?.DateStamp))
    .map((day) => ({ dateStamp: day.DateStamp ?? '', ...extractDayScales(day) }));
  return { observedAtUtc, currentScales, forecastDays };
}

type AlertClassification = Pick<
  SpaceWeatherAlertItem,
  'category' | 'severityScale' | 'provenance' | 'title'
>;

function isGeomagneticMessage(upper: string): boolean {
  return (
    upper.includes('GEOMAGNETIC') || /\bG[1-5]\b/.test(upper) || /\bKP?\s{0,2}[4-9]/.test(upper)
  );
}

function isRadioMessage(upper: string): boolean {
  return upper.includes('RADIO') || /\bR[1-5]\b/.test(upper) || upper.includes('X-RAY');
}

function detectCategoryAndTitle(
  productId: string,
  upper: string,
  severityScale: string,
): Pick<AlertClassification, 'category' | 'title'> {
  if (productId.startsWith('EF') || upper.includes('ELECTRON')) {
    return { category: 'electron_flux', title: 'Elevated Energetic Electron Flux Alert' };
  }
  if (isGeomagneticMessage(upper)) {
    return {
      category: 'geomagnetic_storm',
      title: `Geomagnetic Activity Bulletin (${severityScale})`,
    };
  }
  if (isRadioMessage(upper)) {
    return {
      category: 'radio_blackout',
      title: `Solar Flare & Radio Blackout Bulletin (${severityScale})`,
    };
  }
  if (upper.includes('PROTON') || /\bS[1-5]\b/.test(upper)) {
    return {
      category: 'radiation_storm',
      title: `Solar Radiation Storm Bulletin (${severityScale})`,
    };
  }
  return { category: 'summary', title: `NOAA SWPC Space Weather Bulletin (${productId})` };
}

function classifyAlert(productId: string, message: string): AlertClassification {
  const upper = message.toUpperCase();
  const severityScale = /\b([GRS][1-5])\b/.exec(upper)?.[1] ?? 'Advisory';
  const provenance = /\b(WATCH|WARNING|PREDICTED|FORECAST)\b/.test(upper)
    ? 'official_forecast'
    : 'observed';
  return { ...detectCategoryAndTitle(productId, upper, severityScale), severityScale, provenance };
}

/** Normalize NOAA alerts.json entries into typed SpaceWeatherAlertItem objects. */
export function parseNoaaAlerts(raw: unknown, maxItems: number): SpaceWeatherAlertItem[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw.slice(0, maxItems).map((entry, idx) => {
    const item = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
    const productId = typeof item.product_id === 'string' ? item.product_id.trim() : 'SWPC';
    const rawTime = typeof item.issue_datetime === 'string' ? item.issue_datetime.trim() : '';
    const issuedAtUtc = rawTime
      ? `${rawTime.replace(' ', 'T').slice(0, 19)}Z`
      : new Date().toISOString();
    const rawMessage =
      typeof item.message === 'string' ? item.message.replace(/\r\n/g, '\n').trim() : '';
    return {
      id: `${productId.toLowerCase()}-${issuedAtUtc.replace(/\D/g, '')}-${String(idx)}`,
      productId,
      issuedAtUtc,
      source: 'NOAA Space Weather Prediction Center',
      rawMessage,
      ...classifyAlert(productId, rawMessage),
    };
  });
}

function clampFinite(value: unknown, min: number, max: number): number {
  const num = Number(value ?? min);
  if (!Number.isFinite(num)) {
    return min;
  }
  return Math.max(min, Math.min(max, num));
}

function normalizeKpRow(entry: unknown): KpTimelinePoint {
  const row = (entry && typeof entry === 'object' ? entry : {}) as Record<string, unknown>;
  const rawTag = typeof row.time_tag === 'string' ? row.time_tag : '';
  const timeTag = rawTag.endsWith('Z') || rawTag === '' ? rawTag : `${rawTag}Z`;
  return {
    timeTag,
    kp: clampFinite(row.Kp ?? row.kp_index, 0, 9),
    aRunning: clampFinite(row.a_running, 0, 1000),
    stationCount: Math.round(clampFinite(row.station_count, 0, 100)),
  };
}

/** Parse NOAA 3-hourly planetary K-index array into ordered timeline points. */
export function parseKpTimeline(raw: unknown, maxPoints: number): KpTimelinePoint[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .slice(-maxPoints)
    .map(normalizeKpRow)
    .filter((point) => point.timeTag.length > 4);
}
