/**
 * Pure deterministic space-weather bulletin parser, severity calculator, and fallback builder.
 * Zero I/O: every AI response is grounded by facts computed here.
 * @see PROBLEM_ALIGNMENT.md
 */
import { SPACE_WEATHER_THRESHOLDS } from '../../../shared/constants/space-weather.js';
import type {
  AlertAnalysisRequest,
  AlertAnalysisResponse,
} from '../../../shared/schemas/alert-analysis.js';
import type { SpaceWeatherAlertItem } from '../../../shared/schemas/space-weather.js';
import { evaluateSystemImpacts } from './evaluator.js';
import { AUDIENCE_TIPS, buildFallbackSummaryCopy, SAFETY_NON_CLAIMS } from './impact-table.js';

export interface ParsedSignals {
  readonly rScale: number;
  readonly sScale: number;
  readonly gScale: number;
  readonly kpEstimate: number;
  readonly solarWindKms: number;
  readonly auroraLatitudeDeg: number;
  readonly severityCode: string;
  readonly flareClass: string | null;
  readonly mentionsElectronFlux: boolean;
  readonly isForecastOrWatch: boolean;
  readonly observedFacts: readonly string[];
}

function extractMaxScale(text: string, prefix: 'R' | 'S' | 'G'): number {
  const regex = new RegExp(`\\b${prefix}([1-5])\\b`, 'gi');
  let max = 0;
  for (const match of text.matchAll(regex)) {
    const val = Number.parseInt(match[1] ?? '0', 10);
    if (val > max) max = val;
  }
  return max;
}

function extractKp(text: string, gScale: number): number {
  const match = /\bKp\s{0,3}(?:=|of|index)?\s{0,3}(\d(?:\.\d{1,2})?)/i.exec(text);
  if (match?.[1]) {
    const parsed = Number.parseFloat(match[1]);
    if (Number.isFinite(parsed)) return Math.max(0, Math.min(9, parsed));
  }
  const gToKp = [2, 5, 6, 7, 8, 9] as const;
  return gToKp[gScale] ?? 2;
}

function extractSolarWind(text: string): number {
  const match = /\b(\d{3,4})\s{0,2}km\/s\b/i.exec(text);
  if (match?.[1]) {
    const speed = Number.parseInt(match[1], 10);
    if (Number.isFinite(speed) && speed >= 200 && speed <= 3000) return speed;
  }
  return 400;
}

/** Calculate approximate equatorward aurora visibility latitude from Kp index. */
export function computeAuroraLatitude(kp: number): number {
  const raw =
    SPACE_WEATHER_THRESHOLDS.AURORA_BASE_LATITUDE_DEG -
    kp * SPACE_WEATHER_THRESHOLDS.AURORA_DEG_PER_KP;
  return Number(Math.max(SPACE_WEATHER_THRESHOLDS.MIN_AURORA_LATITUDE_DEG, raw).toFixed(1));
}

function buildSeverityCode(rScale: number, sScale: number, gScale: number): string {
  const parts: string[] = [];
  if (gScale > 0) parts.push(`G${String(gScale)}`);
  if (rScale > 0) parts.push(`R${String(rScale)}`);
  if (sScale > 0) parts.push(`S${String(sScale)}`);
  return parts.length > 0 ? parts.join(' / ') : 'Quiet (G0/R0/S0)';
}

function pickOverride(overrideVal: number | undefined, fallbackVal: number): number {
  return overrideVal ?? fallbackVal;
}

function resolveScaleValues(request: AlertAnalysisRequest) {
  const text = request.alertText;
  const ov = request.observedScaleOverride;
  const rScale = pickOverride(ov?.rScale, extractMaxScale(text, 'R'));
  const sScale = pickOverride(ov?.sScale, extractMaxScale(text, 'S'));
  const gScale = pickOverride(ov?.gScale, extractMaxScale(text, 'G'));
  const kpEstimate = pickOverride(ov?.kp, extractKp(text, gScale));
  const solarWindKms = pickOverride(ov?.solarWindKms, extractSolarWind(text));
  return { text, rScale, sScale, gScale, kpEstimate, solarWindKms };
}

function buildObservedFacts(params: {
  readonly severityCode: string;
  readonly kpEstimate: number;
  readonly auroraLatitudeDeg: number;
  readonly solarWindKms: number;
  readonly flareClass: string | null;
  readonly mentionsElectronFlux: boolean;
  readonly matchedAlert: SpaceWeatherAlertItem | undefined;
}): string[] {
  const matchedLines = params.matchedAlert
    ? [
        `Selected bulletin: ${params.matchedAlert.title} (${params.matchedAlert.id}, ${params.matchedAlert.provenance})`,
        `Verified bulletin timestamp: ${params.matchedAlert.issuedAtUtc} (${params.matchedAlert.source})`,
      ]
    : [];
  return [
    ...matchedLines,
    `NOAA severity extracted: ${params.severityCode}`,
    `Estimated Kp index: ${params.kpEstimate.toFixed(1)} (aurora oval ~${String(params.auroraLatitudeDeg)}° latitude)`,
    `Solar wind reference: ~${String(params.solarWindKms)} km/s`,
    ...(params.flareClass ? [`Flare class noted: ${params.flareClass}`] : []),
    ...(params.mentionsElectronFlux
      ? ['Energetic 2 MeV electron flux threshold mentioned (>1,000 pfu).']
      : []),
  ];
}

/** Extract numeric scales, Kp, wind speed, and factual observations from bulletin text. */
export function parseBulletinSignals(
  request: AlertAnalysisRequest,
  matchedAlert?: SpaceWeatherAlertItem,
): ParsedSignals {
  const { text, rScale, sScale, gScale, kpEstimate, solarWindKms } = resolveScaleValues(request);
  const flareClass = /\b([XMCBA]\d+(?:\.\d+)?)\b/.exec(text)?.[1] ?? null;
  const mentionsElectronFlux = /electron|ALTEF3|pfu/i.test(text);
  const isForecastOrWatch =
    matchedAlert?.provenance === 'official_forecast' ||
    /\b(WATCH|WARNING|PREDICTED|FORECAST)\b/i.test(text);
  const severityCode = buildSeverityCode(rScale, sScale, gScale);
  const auroraLatitudeDeg = computeAuroraLatitude(kpEstimate);
  const observedFacts = buildObservedFacts({
    severityCode,
    kpEstimate,
    auroraLatitudeDeg,
    solarWindKms,
    flareClass,
    mentionsElectronFlux,
    matchedAlert,
  });

  return {
    rScale,
    sScale,
    gScale,
    kpEstimate,
    solarWindKms,
    auroraLatitudeDeg,
    severityCode,
    flareClass,
    mentionsElectronFlux,
    isForecastOrWatch,
    observedFacts,
  };
}

/** Build a complete localized, audience-aware fallback analysis when Gemini is unavailable. */
export function buildDeterministicAnalysis(
  request: AlertAnalysisRequest,
  signals: ParsedSignals,
): AlertAnalysisResponse {
  const lang = request.language;
  const copy = buildFallbackSummaryCopy({
    severityCode: signals.severityCode,
    kpEstimate: signals.kpEstimate,
    isForecastOrWatch: signals.isForecastOrWatch,
    lang,
  });
  return {
    headline: copy.headline,
    plainSummary: copy.plainSummary,
    observedFacts: [...signals.observedFacts],
    forecastContext: copy.forecastContext,
    systemImpacts: evaluateSystemImpacts(signals, lang),
    whatThisDoesNotMean: [...SAFETY_NON_CLAIMS[lang]],
    recommendedActions: [...AUDIENCE_TIPS[request.audience][lang]],
    severityCode: signals.severityCode,
    kpEstimate: signals.kpEstimate,
    auroraLatitudeDeg: signals.auroraLatitudeDeg,
    provenance: {
      explanationSource: 'deterministic_rules',
      cached: false,
      disclaimer: copy.disclaimer,
    },
  };
}

export { evaluateSystemImpacts };
