# Testing & Verification Strategy

## Automated Test Suites (`44 tests` in `17` files + `e2e/`)

| Suite File                                              | Layer & What It Proves                                                                                                                                                                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/server/config/env.test.ts`                       | Validates environment parsing defaults, comma-list normalization, and fail-fast rejection on invalid ports                                                                                                                             |
| `tests/server/lib/cache.test.ts`                        | Proves LRU eviction promotes accessed entries, respects capacity, and expires records past TTL                                                                                                                                         |
| `tests/server/lib/fetch-json.test.ts`                   | Verifies 200 JSON parsing, 502 `AppError` mapping on upstream failure/timeout, and structured logger levels                                                                                                                            |
| `tests/server/middleware/security.test.ts`              | Verifies `X-Forwarded-For` last-hop IP parsing, 403 on cross-site/malformed `Origin` and `Referer`, 429 rate-limit reset, and safe 500 JSON                                                                                            |
| `tests/server/features/space-weather/parsers.test.ts`   | Tests NOAA `R/S/G` scale parsing, 3-day forecasts, alert classification, Kp clamping, and malformed payload safety                                                                                                                     |
| `tests/server/features/space-weather/providers.test.ts` | Tests live parallel NOAA ingestion, auxiliary feed degradation, caching decorator, and fixture fallback                                                                                                                                |
| `tests/server/features/alert-analysis/engine.test.ts`   | Tests deterministic scale/Kp/wind parsing, negative quiet cases staying `nominal`, Hindi localization, and aurora latitude bounds                                                                                                      |
| `tests/server/features/alert-analysis/prompt.test.ts`   | Verifies `<` / `>` escaping, control-char removal, `<untrusted_bulletin>` fencing, and audience/language propagation                                                                                                                   |
| `tests/server/services/gemini-explainer.test.ts`        | Verifies `@google/genai` SDK options (`temperature: 0.2`, JSON schema), empty/malformed/schema-invalid rejection, model failover, and missing key handling                                                                             |
| `tests/server/features/alert-analysis/service.test.ts`  | Verifies SHA-256 cache hits (`cached: true`), deterministic floor preservation, and non-caching of fallbacks                                                                                                                           |
| `tests/server/app.test.ts`                              | HTTP integration tests for `200`, `400`, `403`, `404`, `413` status paths and strict CSP/security headers                                                                                                                              |
| `tests/server/bootstrap.test.ts`                        | Composition root tests across `fixture` and `live` modes and missing client asset fallback                                                                                                                                             |
| `tests/client/lib/format.test.ts`                       | Tests UTC/local timestamp formatting and pure SVG Kp chart bar geometry & color thresholds                                                                                                                                             |
| `tests/client/lib/api.test.ts`                          | Tests browser fetch client success parsing and structured/fallback error extraction                                                                                                                                                    |
| `tests/client/hooks/useNotificationPreferences.test.ts` | Tests `G/R/S/Kp` threshold matching and corrupt/unavailable `localStorage` resilience                                                                                                                                                  |
| `tests/client/App.test.tsx`                             | Full UI flow: landing → observatory, audience propagation, focus moved to result heading, clipboard copy, validation alert, chart/table toggle, arrow-key tabs, glossary, quiz, and Hindi switch                                       |
| `tests/client/components/ObservatoryStates.test.tsx`    | Telemetry error recovery retry, 429 error display, preferences update, and browser `popstate` routing                                                                                                                                  |
| `e2e/observatory.spec.ts`                               | Playwright desktop (`1440×900`) & Pixel 7 mobile tests against built server: `@axe-core/playwright` WCAG 2.2 AA (`0` violations), zero CSP/console errors, zero horizontal overflow, Hindi switch, and `403`/`400` API security probes |

## Verification Commands

```bash
npm run verify      # format:check + eslint + tsc (3 configs) + knip + vitest coverage + build
npm run test:e2e    # Playwright desktop + mobile with axe-core WCAG 2.2 AA & CSP checks
npm run audit:prod  # Production dependency vulnerability audit (0 known issues)
```
