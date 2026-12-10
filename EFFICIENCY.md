# Efficiency & Resource Budget

## Compute-First & Caching Architecture

- **Deterministic Rules Before AI:** `AlertAnalysisService.analyse` computes all numeric scales, aurora latitude, and 4-system impact levels synchronously in pure TypeScript (`src/server/features/alert-analysis/engine.ts`) before making any LLM call.
- **SHA-256 Request Deduplication:** Identical `{ alertText, audience, language, observedScaleOverride }` requests hit `LruTtlCache` (`maxEntries: 128`, `ttlMs: 900_000`) in `src/server/features/alert-analysis/service.ts`. Fallbacks are never cached.
- **Upstream Feed Caching:** `ResilientSpaceWeatherProvider` (`src/server/features/space-weather/providers/resilient.ts`) caches normalized NOAA SWPC snapshots for `180_000` ms (`SPACE_WEATHER_CACHE_TTL_MS`) and fetches the 6 NOAA endpoints in parallel with `AbortSignal.timeout(8_000)` (`src/server/features/space-weather/providers/noaa-swpc.ts`).
- **Fast-First AI Chain:** `GeminiAlertExplainer` (`src/server/services/gemini-explainer.ts`) queries `gemini-3.5-flash-lite`, `gemini-3.1-flash-lite`, then `gemini-3.5-flash` at `temperature: 0.2`, `maxOutputTokens: 2048`, and a `15_000` ms timeout.

## Frontend & Runtime Delivery

- **Code Splitting:** `App.tsx` lazy-loads `ObservatoryPage.tsx` (`React.lazy`) so the landing page never downloads dashboard components on initial paint.
- **Zero Heavy Chart/Animation Libraries:** `KpTimelineChart.tsx` and `SunEarthDiagram.tsx` use native inline SVG and CSS transitions.
- **Self-Hosted Subset Fonts:** Variable WOFF2 fonts (`@fontsource-variable/*`) eliminate third-party font CDN round trips.
- **Transport Compression & Cache Headers:** `hono/compress` compresses HTTP responses; `/assets/*` hashed Vite bundles ship with `Cache-Control: public, max-age=31536000, immutable` (`src/server/index.ts`).
- **Cloud Run Scale-to-Zero:** Single multi-stage Node 22 Alpine container (`Dockerfile`) configured with `--min-instances 0 --max-instances 1 --memory 512Mi --cpu-throttling`.
