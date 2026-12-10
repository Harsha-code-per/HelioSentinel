/**
 * Bilingual UI dictionary contract and English copy for HelioSentinel.
 * @see ACCESSIBILITY.md
 */
import type {
  AudienceContext,
  ImpactLevel,
  Language,
  TechSystemKey,
} from '../../shared/constants/space-weather.js';
import { HI_COPY } from './labels-hi.js';

export interface UiCopy {
  readonly skipLink: string;
  readonly brandTagline: string;
  readonly navOverview: string;
  readonly navObservatory: string;
  readonly heroEyebrow: string;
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
  readonly statusHeading: string;
  readonly observedBadge: string;
  readonly forecastBadge: string;
  readonly simplifiedBadge: string;
  readonly feedHeading: string;
  readonly analyserHeading: string;
  readonly bulletinLabel: string;
  readonly bulletinHint: string;
  readonly audienceLegend: string;
  readonly audienceLabels: Record<AudienceContext, string>;
  readonly analyseButton: string;
  readonly analysingLabel: string;
  readonly copySummary: string;
  readonly copiedLabel: string;
  readonly systemLabels: Record<TechSystemKey, string>;
  readonly impactLabels: Record<ImpactLevel, string>;
  readonly safetyHeading: string;
  readonly factsHeading: string;
  readonly forecastHeading: string;
  readonly actionsHeading: string;
  readonly timelineHeading: string;
  readonly showTableLabel: string;
  readonly showChartLabel: string;
  readonly learningHeading: string;
  readonly glossaryHeading: string;
  readonly glossarySearchLabel: string;
  readonly quizHeading: string;
  readonly prefsHeading: string;
  readonly footerPrivacy: string;
  readonly footerSources: string;
}

const EN_COPY: UiCopy = {
  skipLink: 'Skip to main content',
  brandTagline: 'NOAA Space Weather → Plain Language',
  navOverview: 'Overview',
  navObservatory: 'Observatory',
  heroEyebrow: 'Solar Observatory & Alert Translator',
  heroTitleLine1: 'Read the Sun.',
  heroTitleLine2: 'Protect what matters.',
  heroSummary:
    'Live NOAA space-weather telemetry translated into calm, plain-language guidance on radio, GPS, satellites, and power grids—without alarmism.',
  heroPrimaryCta: 'Open Observatory',
  heroSecondaryCta: 'Try G2 storm example',
  howTitle: 'Three layers between raw solar bulletins and clarity.',
  howLead: 'Observed telemetry is kept distinct from forecasts and plain-language summaries.',
  steps: [
    {
      num: '01',
      title: 'Ingest live NOAA SWPC telemetry',
      body: 'Fetches official R/S/G scales, GOES X-ray flare readings, solar wind speed, IMF Bz, and 3-hourly Kp history.',
    },
    {
      num: '02',
      title: 'Ground impacts in deterministic rules',
      body: 'Maps official scales to cautious impact tiers for HF radio, GPS accuracy, satellites, and power networks.',
    },
    {
      num: '03',
      title: 'Translate with Gemini for your context',
      body: 'Adapts the explanation for students, teachers, astronomers, or drone navigators in English or Hindi.',
    },
  ],
  statusHeading: 'Current Space Weather Conditions',
  observedBadge: 'Observed Data',
  forecastBadge: 'Official Forecast',
  simplifiedBadge: 'Simplified Summary',
  feedHeading: 'Recent NOAA Bulletins',
  analyserHeading: 'Alert Impact Analyser',
  bulletinLabel: 'Space-weather bulletin or event description',
  bulletinHint:
    'Select a live NOAA alert on the left or paste any solar flare / geomagnetic bulletin (10–3000 characters).',
  audienceLegend: 'Who is reading this alert?',
  audienceLabels: {
    student: 'Student',
    educator: 'Educator',
    astronomer: 'Amateur Astronomer',
    navigator: 'Drone / GPS Navigator',
  },
  analyseButton: 'Analyse Alert Impact',
  analysingLabel: 'Translating alert...',
  copySummary: 'Copy plain summary',
  copiedLabel: 'Copied to clipboard',
  systemLabels: {
    hf_radio: 'HF Radio',
    gps_navigation: 'GPS & Navigation',
    satellites: 'Satellites & Spacecraft',
    power_grids: 'Power Infrastructure',
  },
  impactLabels: {
    nominal: 'Nominal',
    watch: 'Watch',
    caution: 'Caution',
    elevated: 'Elevated',
  },
  safetyHeading: 'What this does NOT mean',
  factsHeading: 'Observed Telemetry Grounding',
  forecastHeading: 'Official Forecast Context',
  actionsHeading: 'Practical Next Steps',
  timelineHeading: '24-Hour Planetary Kp Activity',
  showTableLabel: 'Switch to data table',
  showChartLabel: 'Switch to bar chart',
  learningHeading: 'How Solar Activity Reaches Earth',
  glossaryHeading: 'Space Weather Glossary',
  glossarySearchLabel: 'Filter glossary terms',
  quizHeading: 'Classroom Mode Quiz',
  prefsHeading: 'Alert Notification Preferences',
  footerPrivacy:
    'Privacy: Bulletin text is analysed in memory and never stored on a server database.',
  footerSources: 'Telemetry sourced from NOAA Space Weather Prediction Center (SWPC) and GOES-18.',
};

/** Return complete localized UI dictionary for the requested language. */
export function getUiCopy(language: Language): UiCopy {
  return language === 'hi' ? HI_COPY : EN_COPY;
}
