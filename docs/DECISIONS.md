# Architecture Decision Records (ADRs)

## ADR-001: Hexagonal Ports and Adapters for External Telemetry & AI

- **Context:** Space-weather upstream feeds (NOAA SWPC) and LLM APIs (Google Gemini) can time out, rate-limit, or run offline during tests and CI.
- **Decision:** Define small single-purpose interfaces (`SpaceWeatherProvider`, `AlertExplainerPort`) in `src/server/types/ports.ts`. Implement real (`NoaaSwpcProvider`, `GeminiAlertExplainer`), resilient caching (`ResilientSpaceWeatherProvider`), and deterministic baseline (`FixtureSpaceWeatherProvider`, `buildDeterministicAnalysis`) adapters wired solely in `src/server/index.ts`.
- **Consequences:** Unit and HTTP tests run deterministically with zero external network dependencies, while production inherits caching and automatic fallback.

## ADR-002: Single Zod Contract with Jitless Mode Under Strict CSP

- **Context:** Request payloads, server responses, and Gemini JSON outputs must stay synchronized without duplicating TypeScript interfaces, and CSP forbids `unsafe-eval`.
- **Decision:** Define all contracts once in `src/shared/schemas/` with `z.config({ jitless: true })` so Zod never attempts runtime `eval` or `new Function` compilation.
- **Consequences:** Client, server, and AI boundary parsing share exact types and run cleanly under `script-src 'self'`.

## ADR-003: Deterministic Engine First, AI Grounding Second

- **Context:** The brief forbids exaggerating outages or misstating NOAA alert scales. LLMs alone can hallucinate higher severity levels.
- **Decision:** `src/server/features/alert-analysis/engine.ts` extracts NOAA `R/S/G` scales, `Kp`, solar wind speed, and 4-system technology impact tiers deterministically before calling `GeminiAlertExplainer`. `AlertAnalysisService` merges Gemini's audience-tailored prose onto deterministic severity codes, numeric facts, and safety non-claims.
- **Consequences:** Gemini enriches clarity and localization (`en`/`hi`) but can never soften or exaggerate official severity tiers.

## ADR-004: Bounded SHA-256 LRU+TTL Caching Without Caching Fallbacks

- **Context:** Repeated clicks on live NOAA alerts or identical example bulletins should not burn Gemini quota or upstream bandwidth.
- **Decision:** Implement `LruTtlCache` (`src/server/lib/cache.ts`) keyed by a SHA-256 hash of `{ alertText, audience, language, observedScaleOverride }`. Store only valid Gemini responses; never cache rule-based fallbacks.
- **Consequences:** Repeated queries return instantaneously (`cached: true`), while transient Gemini errors recover automatically on the next request.

## ADR-005: Native SVG Visualization & Code-Split Dashboard

- **Context:** Heavy charting and animation libraries bloat initial JS bundles and lower mobile Lighthouse scores.
- **Decision:** Render the 24-hour `Kp` chart (`KpTimelineChart.tsx`) and 4-stage Sun-to-Earth diagram (`SunEarthDiagram.tsx`) in native accessible SVG with an HTML data-table toggle, and lazy-load `ObservatoryPage.tsx` from `App.tsx`.
- **Consequences:** The landing page paints the hero headline and bespoke solar corona backdrop immediately with minimal JavaScript.

## ADR-006: Single-Origin Cloud Run Container

- **Context:** Hosting frontend and backend separately adds CORS complexity and extra latency.
- **Decision:** Multi-stage `Dockerfile` builds `dist/client` and `dist/server`, serving static assets with immutable caching alongside `/api/*` from one Node 22 Hono server on port `8080`.
- **Consequences:** Zero cross-origin configuration needed in production and scale-to-zero free-tier deployment on Cloud Run.
