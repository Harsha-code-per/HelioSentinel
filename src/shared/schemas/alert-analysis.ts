/**
 * Zod contracts for the Alert Analyser request, deterministic technology impacts, and AI summary.
 * Shared across the server engine, Gemini response schema validation, and frontend result cards.
 * @see docs/AI_PIPELINE.md
 */
import { z } from 'zod';
import {
  AUDIENCE_CONTEXTS,
  IMPACT_LEVELS,
  SUPPORTED_LANGUAGES,
  TECH_SYSTEM_KEYS,
} from '../constants/space-weather.js';

z.config({ jitless: true });

const LanguageSchema = z.enum(SUPPORTED_LANGUAGES);
const AudienceContextSchema = z.enum(AUDIENCE_CONTEXTS);
const TechSystemKeySchema = z.enum(TECH_SYSTEM_KEYS);
const ImpactLevelSchema = z.enum(IMPACT_LEVELS);

export const AlertAnalysisRequestSchema = z.object({
  alertText: z
    .string()
    .trim()
    .min(10, 'Alert text must be at least 10 characters.')
    .max(3000, 'Alert text cannot exceed 3000 characters.'),
  alertId: z.string().trim().max(120).optional(),
  audience: AudienceContextSchema.default('student'),
  language: LanguageSchema.default('en'),
  observedScaleOverride: z
    .object({
      kp: z.number().min(0).max(9).optional(),
      rScale: z.number().int().min(0).max(5).optional(),
      sScale: z.number().int().min(0).max(5).optional(),
      gScale: z.number().int().min(0).max(5).optional(),
      solarWindKms: z.number().min(100).max(3000).optional(),
    })
    .optional(),
});
export type AlertAnalysisRequest = z.infer<typeof AlertAnalysisRequestSchema>;

export const SystemImpactSchema = z.object({
  system: TechSystemKeySchema,
  level: ImpactLevelSchema,
  summary: z.string(),
  confidenceNote: z.string(),
});
export type SystemImpact = z.infer<typeof SystemImpactSchema>;

const BoundedLine = z.string().trim().min(1).max(240);
const BoundedProse = z.string().trim().min(1).max(900);

export const GeminiExplanationSchema = z.object({
  headline: BoundedLine,
  plainSummary: BoundedProse,
  forecastContext: BoundedProse,
  whatThisDoesNotMean: z.array(BoundedLine).max(6),
  recommendedActions: z.array(BoundedLine).max(6),
  systemGuidance: z.object({
    hf_radio: BoundedProse,
    gps_navigation: BoundedProse,
    satellites: BoundedProse,
    power_grids: BoundedProse,
  }),
});
export type GeminiExplanation = z.infer<typeof GeminiExplanationSchema>;

export const AlertAnalysisResponseSchema = z.object({
  headline: z.string(),
  plainSummary: z.string(),
  observedFacts: z.array(z.string()),
  forecastContext: z.string(),
  systemImpacts: z.array(SystemImpactSchema),
  whatThisDoesNotMean: z.array(z.string()),
  recommendedActions: z.array(z.string()),
  severityCode: z.string(),
  kpEstimate: z.number().min(0).max(9),
  auroraLatitudeDeg: z.number().min(30).max(90),
  provenance: z.object({
    explanationSource: z.enum(['gemini', 'deterministic_rules']),
    modelUsed: z.string().optional(),
    cached: z.boolean(),
    disclaimer: z.string(),
  }),
});
export type AlertAnalysisResponse = z.infer<typeof AlertAnalysisResponseSchema>;

export const NotificationPreferencesSchema = z.object({
  enabled: z.boolean(),
  minGScale: z.number().int().min(0).max(5),
  minRScale: z.number().int().min(0).max(5),
  minSScale: z.number().int().min(0).max(5),
  minKp: z.number().min(0).max(9),
});
export type NotificationPreferences = z.infer<typeof NotificationPreferencesSchema>;
