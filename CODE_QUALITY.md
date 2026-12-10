# Code Quality Standards & Measured Audit

## Architectural Layering

HelioSentinel separates shared contracts, server logic/adapters, and React presentation into predictable directories:

- `src/shared/` — Single source of truth for Zod schemas (`schemas/`) and domain thresholds/tables (`constants/`).
- `src/server/config/` — Startup env validation (`env.ts`), HTTP status map (`http.ts`), operational bounds (`limits.ts`), and CSP/security headers (`security-policy.ts`).
- `src/server/types/` — Narrow port interfaces (`SpaceWeatherProvider`, `AlertLookupPort`, `AlertExplainerPort`).
- `src/server/lib/` — Reusable primitives (`AppError`, `logger`, `fetchJsonWithTimeout`, `LruTtlCache`).
- `src/server/middleware/` — Security headers, same-origin CSRF guard, chunked+declared body-size limit, bounded IP rate limiter, and central error handler.
- `src/server/features/` — Vertical domain slices (`space-weather/` and `alert-analysis/`), matching the brief's core concepts.
- `src/server/services/` — Google Gemini structured-output adapter (`gemini-explainer.ts`).
- `src/client/` — Code-split React 19 UI (`components/`, `hooks/`, `lib/`, `config/`, `pages/`, `styles/`).

## Measured Repository Audit

| Metric                                      | Measured Result                                                                                               | Enforced By                                                                             |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Formatter                                   | 0 unformatted files (`prettier --check .`)                                                                    | `.prettierrc.json`, `.husky/pre-commit`                                                 |
| Lint errors & warnings                      | 0 errors, 0 warnings (`eslint . --max-warnings=0`)                                                            | `eslint.config.js` (`strictTypeChecked`, `stylisticTypeChecked`, `sonarjs`, `jsx-a11y`) |
| Type checking                               | 0 errors across client, server, and e2e configs                                                               | `tsconfig.json`, `tsconfig.server.json`, `tsconfig.e2e.json`                            |
| Dead files & exports                        | 0 unused files, exports, or dependencies (`knip`)                                                             | `knip.json`                                                                             |
| Production dependency vulnerabilities       | 0 (`npm audit --omit=dev`)                                                                                    | `.github/workflows/ci.yml`                                                              |
| Complexity & size limits                    | Cyclomatic ≤ 8, cognitive ≤ 15, depth ≤ 3, params ≤ 3, fn ≤ 35 lines (≤ 60 TSX), file ≤ 200 non-comment lines | `eslint.config.js`                                                                      |
| Source files (`src/**/*.ts,tsx`)            | 62 files (5,340 total lines)                                                                                  | Measured via `find` & `wc -l`                                                           |
| Longest logic module                        | `src/server/features/space-weather/providers/parsers.ts` (191 raw lines)                                      | `eslint.config.js`                                                                      |
| Longest UI components                       | `AlertResultPanel.tsx` (212 raw lines; ≤ 200 code lines), `AlertAnalyserSection.tsx` (198 raw lines)          | `eslint.config.js`                                                                      |
| `any` / `@ts-ignore` / `eval` / `innerHTML` | 0 occurrences                                                                                                 | `eslint.config.js`, `z.config({ jitless: true })`                                       |
| Unit & UI test coverage                     | 44 tests across 17 files: 98.49% lines, 98.49% statements, 96.00% functions, 89.56% branches                  | `vitest.config.ts`                                                                      |
