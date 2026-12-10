/**
 * Google Gemini structured-output AlertExplainerPort implementation using @google/genai.
 * Uses systemInstruction fencing, a fast-first model chain, >=10s timeout, responseSchema,
 * and post-generation alarmism verification before accepting AI output.
 * @see docs/AI_PIPELINE.md
 */
import { GoogleGenAI, Type, type Schema } from '@google/genai';
import {
  GeminiExplanationSchema,
  type AlertAnalysisRequest,
  type GeminiExplanation,
} from '../../shared/schemas/alert-analysis.js';
import { SERVER_LIMITS } from '../config/limits.js';
import { buildAlertAnalysisPrompt, SYSTEM_INSTRUCTION } from '../features/alert-analysis/prompt.js';
import { logger } from '../lib/logger.js';
import type {
  AiExplainerResult,
  AlertExplainerPort,
  DeterministicContext,
} from '../types/ports.js';

const GEMINI_RESPONSE_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    headline: { type: Type.STRING },
    plainSummary: { type: Type.STRING },
    forecastContext: { type: Type.STRING },
    whatThisDoesNotMean: { type: Type.ARRAY, items: { type: Type.STRING } },
    recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
    systemGuidance: {
      type: Type.OBJECT,
      properties: {
        hf_radio: { type: Type.STRING },
        gps_navigation: { type: Type.STRING },
        satellites: { type: Type.STRING },
        power_grids: { type: Type.STRING },
      },
      required: ['hf_radio', 'gps_navigation', 'satellites', 'power_grids'],
    },
  },
  required: [
    'headline',
    'plainSummary',
    'forecastContext',
    'whatThisDoesNotMean',
    'recommendedActions',
    'systemGuidance',
  ],
};

const ALARMIST_PATTERN =
  /\b(guaranteed (?:blackout|outage|failure)|grid collapse|lethal radiation|human health hazard)\b|(?:ब्लैकआउट होना तय|स्वास्थ्य के लिए घातक|पूरी तरह बिजली बंद)/i;

function hasAlarmistOverclaim(explanation: GeminiExplanation): boolean {
  const prose = [
    explanation.headline,
    explanation.plainSummary,
    explanation.forecastContext,
    ...explanation.recommendedActions,
    explanation.systemGuidance.hf_radio,
    explanation.systemGuidance.gps_navigation,
    explanation.systemGuidance.satellites,
    explanation.systemGuidance.power_grids,
  ].join(' ');
  return ALARMIST_PATTERN.test(prose);
}

export interface GenAiRunner {
  generateJson(
    model: string,
    prompt: string,
    systemInstruction: string,
  ): Promise<string | undefined>;
}

function createSdkRunner(apiKey: string): GenAiRunner {
  const client = new GoogleGenAI({ apiKey });
  return {
    async generateJson(
      model: string,
      prompt: string,
      systemInstruction: string,
    ): Promise<string | undefined> {
      const response = await client.models.generateContent({
        model,
        contents: prompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingBudget: 0 },
          temperature: SERVER_LIMITS.GEMINI_TEMPERATURE,
          maxOutputTokens: SERVER_LIMITS.GEMINI_MAX_OUTPUT_TOKENS,
          responseMimeType: 'application/json',
          responseSchema: GEMINI_RESPONSE_SCHEMA,
          abortSignal: AbortSignal.timeout(SERVER_LIMITS.GEMINI_TIMEOUT_MS),
        },
      });
      return response.text;
    },
  };
}

export class GeminiAlertExplainer implements AlertExplainerPort {
  private readonly models: readonly string[];
  private readonly runner: GenAiRunner | null;

  /** Build a Gemini explainer; passes null runner cleanly when GEMINI_API_KEY is empty. */
  constructor(apiKey: string, models: readonly string[], customRunner?: GenAiRunner) {
    this.models = models;
    this.runner = customRunner ?? (apiKey.length > 0 ? createSdkRunner(apiKey) : null);
  }

  /** Try each configured Gemini model in sequence and validate output against safety & schema rules. */
  async explain(
    request: AlertAnalysisRequest,
    context: DeterministicContext,
  ): Promise<AiExplainerResult | null> {
    if (!this.runner) {
      return null;
    }
    const prompt = buildAlertAnalysisPrompt(request, context);
    for (const model of this.models) {
      const result = await this.tryModel(model, prompt);
      if (result) {
        return result;
      }
    }
    return null;
  }

  private async tryModel(model: string, prompt: string): Promise<AiExplainerResult | null> {
    if (!this.runner) {
      return null;
    }
    try {
      const rawText = await this.runner.generateJson(model, prompt, SYSTEM_INSTRUCTION);
      if (!rawText) {
        logger.warn('Gemini returned empty response text', { model });
        return null;
      }
      const parsedJson = JSON.parse(rawText) as unknown;
      const validated = GeminiExplanationSchema.safeParse(parsedJson);
      if (!validated.success || hasAlarmistOverclaim(validated.data)) {
        logger.warn('Gemini JSON failed schema or safety validation', { model });
        return null;
      }
      return { explanation: validated.data, modelUsed: model };
    } catch (error) {
      logger.warn('Gemini model attempt failed', {
        model,
        reason: error instanceof Error ? error.message : 'unknown_error',
      });
      return null;
    }
  }
}
