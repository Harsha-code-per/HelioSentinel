/**
 * Pure deterministic space-weather bulletin parser, severity calculator, and fallback builder.
 * Zero I/O: every AI response is grounded by facts computed here.
 * @see PROBLEM_ALIGNMENT.md
 */
import {
  SPACE_WEATHER_THRESHOLDS,
  TECH_SYSTEM_KEYS,
  type ImpactLevel,
  type Language,
  type TechSystemKey,
} from '../../../shared/constants/space-weather.js';
import type {
  AlertAnalysisRequest,
  AlertAnalysisResponse,
  SystemImpact,
} from '../../../shared/schemas/alert-analysis.js';
import {
  AUDIENCE_TIPS,
  buildFallbackSummaryCopy,
  SAFETY_NON_CLAIMS,
  SYSTEM_IMPACT_COPY,
} from './impact-table.js';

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

/** Extract numeric scales, Kp, wind speed, and factual observations from bulletin text. */
export function parseBulletinSignals(request: AlertAnalysisRequest): ParsedSignals {
  const { text, rScale, sScale, gScale, kpEstimate, solarWindKms } = resolveScaleValues(request);
  const flareClass = /\b([XMCBA]\d+(?:\.\d+)?)\b/.exec(text)?.[1] ?? null;
  const mentionsElectronFlux = /electron|ALTEF3|pfu/i.test(text);
  const isForecastOrWatch = /\b(WATCH|WARNING|PREDICTED|FORECAST)\b/i.test(text);
  const severityCode = buildSeverityCode(rScale, sScale, gScale);
  const auroraLatitudeDeg = computeAuroraLatitude(kpEstimate);
  const observedFacts = [
    `NOAA severity extracted: ${severityCode}`,
    `Estimated Kp index: ${kpEstimate.toFixed(1)} (aurora oval ~${String(auroraLatitudeDeg)}° latitude)`,
    `Solar wind reference: ~${String(solarWindKms)} km/s`,
    ...(flareClass ? [`Flare class noted: ${flareClass}`] : []),
    ...(mentionsElectronFlux
      ? ['Energetic 2 MeV electron flux threshold mentioned (>1,000 pfu).']
      : []),
  ];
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

function resolveSystemLevel(system: TechSystemKey, signals: ParsedSignals): ImpactLevel {
  if (system === 'hf_radio') {
    return scaleToImpactLevel(
      Math.max(signals.rScale, signals.sScale, signals.gScale >= 3 ? 2 : 0),
    );
  }
  if (system === 'gps_navigation') {
    return scaleToImpactLevel(
      Math.max(signals.gScale, kpToTier(signals.kpEstimate), signals.rScale >= 3 ? 1 : 0),
    );
  }
  if (system === 'satellites') {
    return scaleToImpactLevel(
      Math.max(signals.sScale, signals.gScale, signals.mentionsElectronFlux ? 1 : 0),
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
