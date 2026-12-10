/**
 * Bilingual UI dictionary contract and language resolver for HelioSentinel.
 * English and Hindi copy live in labels-en.ts and labels-hi.ts to keep files focused.
 * @see ACCESSIBILITY.md
 */
import type {
  AudienceContext,
  ImpactLevel,
  Language,
  TechSystemKey,
} from '../../shared/constants/space-weather.js';
import { EN_COPY } from './labels-en.js';
import { HI_COPY } from './labels-hi.js';

export interface UiCopy {
  readonly skipLink: string;
  readonly brandTagline: string;
  readonly navOverview: string;
  readonly navObservatory: string;
  readonly heroTitleLine1: string;
  readonly heroTitleLine2: string;
  readonly heroSummary: string;
  readonly heroPrimaryCta: string;
  readonly heroSecondaryCta: string;
  readonly howTitle: string;
  readonly howLead: string;
  readonly steps: readonly {
    readonly num: string;
    readonly title: string;
    readonly body: string;
  }[];
  readonly loadingWorkspace: string;
  readonly loadingTelemetry: string;
  readonly telemetryErrorTitle: string;
  readonly retryTelemetry: string;
  readonly statusHeading: string;
  readonly refreshFeed: string;
  readonly modeLabel: string;
  readonly unavailableLabel: string;
  readonly degradedFeedNotice: string;
  readonly thresholdMatchedLabel: string;
  readonly metricKp: string;
  readonly metricWind: string;
  readonly metricImf: string;
  readonly metricFlare: string;
  readonly peakLabel: string;
  readonly rMinorLabel: string;
  readonly observedBadge: string;
  readonly forecastBadge: string;
  readonly simplifiedBadge: string;
  readonly feedHeading: string;
  readonly analyserHeading: string;
  readonly bulletinLabel: string;
  readonly bulletinHint: string;
  readonly validationMinLength: string;
  readonly audienceLegend: string;
  readonly audienceLabels: Record<AudienceContext, string>;
  readonly analyseButton: string;
  readonly analysingLabel: string;
  readonly clearAnalysisLabel: string;
  readonly readyTitle: string;
  readonly readyHint: string;
  readonly sourceDeterministic: string;
  readonly cachedLabel: string;
  readonly scaleBadgeLabel: string;
  readonly kpBadgeLabel: string;
  readonly auroraBadgeLabel: string;
  readonly copySummary: string;
  readonly copiedLabel: string;
  readonly copyFailedLabel: string;
  readonly systemLabels: Record<TechSystemKey, string>;
  readonly impactLabels: Record<ImpactLevel, string>;
  readonly safetyHeading: string;
  readonly factsHeading: string;
  readonly forecastHeading: string;
  readonly actionsHeading: string;
  readonly timelineHeading: string;
  readonly timelineSubtitle: string;
  readonly timelineUnavailable: string;
  readonly timelineThresholdText: string;
  readonly timelineAriaLabel: string;
  readonly showTableLabel: string;
  readonly showChartLabel: string;
  readonly tableHeaders: readonly [string, string, string, string];
  readonly learningHeading: string;
  readonly glossaryHeading: string;
  readonly glossarySearchLabel: string;
  readonly glossaryPlaceholder: string;
  readonly glossaryEmpty: string;
  readonly quizHeading: string;
  readonly quizCorrect: string;
  readonly quizReview: string;
  readonly prefsHeading: string;
  readonly prefsSubtitle: string;
  readonly prefsEnable: string;
  readonly prefsCheckNow: string;
  readonly prefsMinG: string;
  readonly prefsMinR: string;
  readonly prefsMinS: string;
  readonly prefsMinKp: string;
  readonly prefsActiveNow: string;
  readonly prefsNoneExceeded: string;
  readonly footerPrivacy: string;
  readonly footerSources: string;
}

/** Return complete localized UI dictionary for the requested language. */
export function getUiCopy(language: Language): UiCopy {
  return language === 'hi' ? HI_COPY : EN_COPY;
}
