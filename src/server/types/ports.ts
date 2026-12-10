/**
 * Hexagonal port interfaces separating core logic from external APIs and AI SDKs.
 * Every external dependency has at least two implementations (live and fixture/fallback).
 * @see CODE_QUALITY.md
 */
import type {
  AlertAnalysisRequest,
  GeminiExplanation,
} from '../../shared/schemas/alert-analysis.js';
import type {
  SpaceWeatherAlertItem,
  SpaceWeatherSnapshot,
} from '../../shared/schemas/space-weather.js';

export interface SpaceWeatherProvider {
  readonly name: string;
  getSnapshot(): Promise<SpaceWeatherSnapshot>;
}

export interface AlertLookupPort {
  getAlertById(alertId: string): Promise<SpaceWeatherAlertItem | undefined>;
}

export interface DeterministicContext {
  readonly severityCode: string;
  readonly kpEstimate: number;
  readonly auroraLatitudeDeg: number;
  readonly observedFacts: readonly string[];
  readonly matchedAlert?: SpaceWeatherAlertItem;
}

export interface AiExplainerResult {
  readonly explanation: GeminiExplanation;
  readonly modelUsed: string;
}

export interface AlertExplainerPort {
  explain(
    request: AlertAnalysisRequest,
    context: DeterministicContext,
  ): Promise<AiExplainerResult | null>;
}
