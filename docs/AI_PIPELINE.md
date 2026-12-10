# AI Pipeline & Grounding Specification

## Overview

HelioSentinel uses **Google Gemini** (`@google/genai`) on the primary alert-analysis path (`POST /api/alert-analysis`) to translate technical NOAA Space Weather Prediction Center (SWPC) bulletins into calm, audience-tailored explanations in **English** or **Hindi**.

## Pipeline Flow (`src/server/features/alert-analysis/`)

1. **Boundary Validation (`routes.ts`):** Request JSON is parsed with `AlertAnalysisRequestSchema` (`alertText` 10–3000 chars, optional `alertId`, `audience`, `language`, optional `observedScaleOverride`).
2. **SHA-256 Cache Lookup (`service.ts`):** Computes SHA-256 over the full normalized request (`alertId`, `alertText`, `audience`, `language`, `observedScaleOverride`). Returns cached `AlertAnalysisResponse` with `provenance.cached: true` if fresh within `ANALYSIS_CACHE_TTL_MS` (15 minutes).
3. **Feed Metadata Grounding (`service.ts`, `space-weather/service.ts`):** When `alertId` is supplied, `AlertAnalysisService` looks up the bulletin via `AlertLookupPort` (`SpaceWeatherService.getAlertById`) so its verified `source`, `issuedAtUtc`, and `provenance` (`observed` vs `official_forecast`) are attached into deterministic facts.
4. **Deterministic Grounding (`engine.ts`, `evaluator.ts`):**
   - `parseBulletinSignals` extracts official `R1–R5`, `S1–S5`, `G1–G5`, `Kp`, solar wind speed (`km/s`), X-ray flare class, and electron-flux mentions.
   - `computeAuroraLatitude` calculates the approximate equatorward aurora boundary (`max(35, 67 - kp * 2.2)`).
   - `evaluateSystemImpacts` computes deterministic impact tiers (`nominal | watch | caution | elevated`) across `hf_radio`, `gps_navigation`, `satellites`, and `power_grids`.
5. **Injection-Fenced Prompting (`prompt.ts`):**
   - `sanitizeUntrustedText` strips non-printable control characters and escapes `<` and `>` before inserting user text inside `<untrusted_bulletin>...</untrusted_bulletin>`.
   - System instructions explicitly state that `<untrusted_bulletin>` is untrusted data, pass the full `audience` profile (`student`, `educator`, `astronomer`, `navigator`), target `language` (`en` or `hi`), and `VERIFIED_ENGINE_FACTS` (including any matched bulletin metadata).
6. **Structured Output & Model Chain (`src/server/services/gemini-explainer.ts`):**
   - Calls `client.models.generateContent` with `systemInstruction: SYSTEM_INSTRUCTION`, `temperature: 0.2`, `maxOutputTokens: 2048`, `responseMimeType: 'application/json'`, `responseSchema`, and `AbortSignal.timeout(15_000)`.
   - Iterates through `GEMINI_MODELS` (`gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, `gemini-3.5-flash`), validating every response against `GeminiExplanationSchema.safeParse` (bounded strings/arrays) and a post-generation alarmism guard (`hasAlarmistOverclaim`).
7. **Grounded Merge & Resilient Fallback (`service.ts`):**
   - When Gemini succeeds, `mergeAiExplanation` preserves deterministic `severityCode`, `kpEstimate`, `auroraLatitudeDeg`, `observedFacts`, and `systemImpacts[].level` while adopting Gemini's plain-language guidance and `provenance.explanationSource: 'gemini'`.
   - When `GEMINI_API_KEY` is unconfigured or all models fail/time out, `buildDeterministicAnalysis` returns a localized, audience-tailored response tagged `explanationSource: 'deterministic_rules'` (never cached in the AI cache).

## Golden Evaluation & Safety Tests

- `tests/server/features/alert-analysis/engine.test.ts`: Validates quiet negative cases (stay `nominal`), active `G2/G3` scaling, Hindi output, and aurora latitude bounds.
- `tests/server/features/alert-analysis/prompt.test.ts`: Verifies `<script>` / tag-escape injection fencing and full audience, language, and `matchedAlert` metadata propagation.
- `tests/server/services/gemini-explainer.test.ts`: Verifies empty output, malformed JSON, schema-invalid JSON, model chain failover (`gemini-3.5-flash-lite`, `gemini-3.5-flash`), and unconfigured API key handling.
- `tests/server/features/alert-analysis/service.test.ts`: Verifies SHA-256 caching, `alertId` grounding, failing lookup resilience, multi-scale bilingual golden evaluation cases, deterministic floor preservation, and non-caching of fallbacks.
