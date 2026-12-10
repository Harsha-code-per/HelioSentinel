# HelioSentinel — Space Weather Alert Analyser

Turn complex NOAA space-weather bulletins into calm, plain-language alerts about possible effects on everyday technology—without exaggeration.

**Live App (Cloud Run):** https://heliosentinel-877236033964.asia-south1.run.app

**Stack:** TypeScript · React 19 · Vite · Hono · Zod (`jitless`) · Google Gemini (`@google/genai`) · Vitest · Playwright + Axe · Docker · Google Cloud Run

---

## Contents

1. [Chosen Vertical & Problem Mapping](#chosen-vertical--problem-mapping)
2. [Approach and Logic](#approach-and-logic)
3. [How the Solution Works](#how-the-solution-works)
4. [Google Services Used](#google-services-used)
5. [Assumptions](#assumptions)
6. [Evaluation Map](#evaluation-map)
7. [Engineering Principles](#engineering-principles)
8. [Run Locally & Verification](#run-locally--verification)
9. [Deploy Commands](#deploy-commands)
10. [Project Layout](#project-layout)
11. [Sources & License](#sources--license)

---

## Chosen Vertical & Problem Mapping

Students, educators, amateur astronomers, and drone/outdoor navigators often encounter technical NOAA Space Weather Prediction Center (SWPC) alerts (e.g., `ALTEF3`, `WATA20`, `Kp 6`, `Bz -10 nT`, `M5.4`) without knowing whether daily smartphone GPS, Wi-Fi, or household power are actually affected. **HelioSentinel** grounds every alert in official NOAA telemetry and deterministic physics thresholds before translating it into clear, calibrated guidance.

| Brief Requirement      | Delivered Feature                                                                                                               | Code Location                                                 | Verification                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------ |
| Space-weather feed     | Parallel ingestion of 6 live NOAA SWPC feeds with TTL cache & baseline snapshot fallback                                        | `src/server/features/space-weather/`                          | `tests/server/features/space-weather/`                 |
| Simple status display  | Latest event, UTC & local timestamps, `Kp`, solar wind, `Bz/Bt`, flare class, and provenance badges                             | `src/client/components/observatory/StatusPanel.tsx`           | `tests/client/App.test.tsx`                            |
| Impact explanation     | Deterministic 4-system impacts (`HF Radio`, `GPS`, `Satellites`, `Power Grids`) + Gemini audience translation (`en`/`hi`)       | `src/server/features/alert-analysis/`, `AlertResultPanel.tsx` | `tests/server/features/alert-analysis/`                |
| Severity context       | Official NOAA `R / S / G` (`0–5`) meters paired with text labels and plain-language meaning                                     | `src/shared/constants/noaa-scales.ts`, `StatusPanel.tsx`      | `tests/client/App.test.tsx`                            |
| Learning section       | Interactive 4-stage Sun-to-Earth magnetosphere SVG diagram + searchable Glossary + Classroom Quiz                               | `SunEarthDiagram.tsx`, `LearningLabSection.tsx`               | `tests/client/App.test.tsx`, `e2e/observatory.spec.ts` |
| Timeline & preferences | Native SVG 24h `Kp` bar chart (with table toggle) + saved `G/R/S/Kp` threshold preferences                                      | `KpTimelineChart.tsx`, `PreferencesPanel.tsx`                 | `tests/client/lib/format.test.ts`                      |
| Accuracy & safety      | Separates **Observed Data**, **Official Forecast**, and **Simplified Summary**; includes _"What this does NOT mean"_ guardrails | `engine.ts`, `prompt.ts`, `AlertResultPanel.tsx`              | `tests/server/features/alert-analysis/prompt.test.ts`  |

---

## Approach and Logic

```mermaid
flowchart LR
  U[User / Student / Educator] --> V[Zod Schema + CSRF & Rate Limit]
  V --> C{SHA-256 LRU Cache}
  C -- Hit --> R[Return Grounded Response]
  C -- Miss --> D[Deterministic NOAA Scale & Impact Engine]
  D --> P[Injection-Fenced Prompt + Verified Facts]
  P --> G[Gemini Structured Output Chain]
  G -- Valid JSON --> M[Merge Prose onto Deterministic Floor]
  G -- Timeout / Error --> F[Localized Rule-Based Fallback]
  M --> R
  F --> R
```

1. **Deterministic Core First (`engine.ts`):** Parses `R1–R5`, `S1–S5`, `G1–G5`, `Kp`, solar wind speed, and flare class; computes approximate aurora latitude and 4-system technology impact levels.
2. **Injection-Fenced Gemini Translation (`prompt.ts`, `gemini-explainer.ts`):** Escapes `<`/`>`, fences input in `<untrusted_bulletin>`, enforces `temperature: 0.2` and `responseSchema`, and never lets AI alter numeric facts or severity tiers.
3. **Bilingual Resilience:** Both Gemini and deterministic fallback support **English** and **Hindi (`हिन्दी`)** across all four audience profiles (`student`, `educator`, `astronomer`, `navigator`).

---

## How the Solution Works

| Step | Module                                                       | Action                                                                                                                            |
| ---- | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| 1    | `src/client/App.tsx`, `src/client/pages/ObservatoryPage.tsx` | Requests `GET /api/space-weather` via `useSpaceWeather` and renders `StatusPanel`, feed list, chart, and Learning Lab             |
| 2    | `src/server/features/space-weather/providers/resilient.ts`   | Serves cached snapshot within 180 s TTL or fetches 6 NOAA SWPC JSON feeds in parallel (falling back to prepared snapshot offline) |
| 3    | `src/client/components/observatory/BulletinForm.tsx`         | Validates input (`10–3000` chars) and sends `{ alertText, audience, language }` to `POST /api/alert-analysis`                     |
| 4    | `src/server/middleware/`                                     | Enforces strict CSP, same-origin CSRF check, 16 KB body limit, and 30 req/min IP rate limit                                       |
| 5    | `src/server/features/alert-analysis/service.ts`              | Runs deterministic engine, checks SHA-256 cache, invokes `GeminiAlertExplainer`, validates output, and returns grounded JSON      |

### Example `POST /api/alert-analysis` Output

```json
{
  "headline": "Space Weather Status: G2 (Kp ~6.0)",
  "severityCode": "G2",
  "kpEstimate": 6,
  "auroraLatitudeDeg": 53.8,
  "systemImpacts": [
    {
      "system": "hf_radio",
      "level": "nominal",
      "summary": "High-frequency (HF) radio propagation is normal across sunlit and polar paths."
    },
    {
      "system": "gps_navigation",
      "level": "caution",
      "summary": "Minor timing jitter in single-frequency GNSS/GPS is possible at high latitudes; everyday maps remain usable."
    }
  ],
  "provenance": {
    "explanationSource": "deterministic_rules",
    "cached": false
  }
}
```

---

## Google Services Used

| Service                             | Purpose                                                                                                                             | Implementation                            |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Google Gemini (`@google/genai`)** | Structured plain-language alert translation & localization (`gemini-3.5-flash-lite` → `gemini-3.1-flash-lite` → `gemini-3.5-flash`) | `src/server/services/gemini-explainer.ts` |
| **Google Cloud Run**                | Scale-to-zero single-container hosting (`min-instances 0`, `max-instances 1`, `512Mi`)                                              | `Dockerfile`, `.gcloudignore`             |
| **Google Secret Manager**           | Injects `GEMINI_API_KEY` at runtime without storing secrets in code or image                                                        | Cloud Run `--set-secrets`                 |

---

## Assumptions

- Public NOAA SWPC JSON endpoints (`services.swpc.noaa.gov`) are accessible in production; when unreachable or rate-limited, `ResilientSpaceWeatherProvider` falls back to the verified prepared snapshot (`dataMode: 'fixture'`) and labels missing auxiliary telemetry explicitly as `Unavailable` (never masking feed outages as `0 Kp`).
- If `GEMINI_API_KEY` is omitted, the application operates deterministically using localized rule-based explanations (`explanationSource: 'deterministic_rules'`).
- Submitted bulletins are transient and never stored in a database.

### Why Not Just Paste Alerts Into a General Chatbot?

- **Grounded Live Telemetry:** HelioSentinel fetches 6 live NOAA SWPC and GOES X-ray endpoints with explicit UTC/local provenance and `alertId` metadata linking before analysis starts.
- **Non-Alarmist Safety Floors:** Deterministic TypeScript rules compute `R/S/G`, `Kp`, aurora latitude bounds, and the 4-system technology impact matrix before AI runs—Gemini adapts explanation clarity, never severity levels or outage certainty.
- **Zero-Key Deterministic Continuity:** When quotas or network calls fail, users immediately receive calibrated English or Hindi guidance from deterministic domain rules.

---

## Evaluation Map

| Criterion         | Primary Document                                                                         | Key Files                                                                              |
| ----------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Code Quality      | [CODE_QUALITY.md](CODE_QUALITY.md), [docs/DECISIONS.md](docs/DECISIONS.md)               | `eslint.config.js`, `src/server/bootstrap.ts`, `src/shared/schemas/`                   |
| Security          | [SECURITY.md](SECURITY.md)                                                               | `src/server/middleware/`, `src/server/config/security-policy.ts`, `prompt.ts`          |
| Efficiency        | [EFFICIENCY.md](EFFICIENCY.md)                                                           | `src/server/lib/cache.ts`, `src/client/App.tsx`, `KpTimelineChart.tsx`                 |
| Testing           | [TESTING.md](TESTING.md)                                                                 | `tests/` (44 tests in 17 files), `e2e/observatory.spec.ts`, `.github/workflows/ci.yml` |
| Accessibility     | [ACCESSIBILITY.md](ACCESSIBILITY.md)                                                     | `src/client/styles/base.css`, `BulletinForm.tsx`, `SunEarthDiagram.tsx`                |
| Problem Alignment | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md), [docs/AI_PIPELINE.md](docs/AI_PIPELINE.md) | `src/server/features/space-weather/`, `src/server/features/alert-analysis/`            |

---

## Engineering Principles

| Principle                         | How Applied                                                                      | Evidence                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Single Source of Truth            | Shared Zod schemas & constants imported by client, server, and AI boundary       | `src/shared/schemas/`, `src/shared/constants/`                             |
| Dependency Inversion              | External feeds and AI SDK hidden behind narrow port interfaces wired in one root | `src/server/types/ports.ts`, `src/server/bootstrap.ts`                     |
| Functional Core, Imperative Shell | Pure deterministic rules & SVG geometry isolated from HTTP/fetch I/O             | `src/server/features/alert-analysis/engine.ts`, `src/client/lib/format.ts` |
| Data Over Branches                | Scale definitions, tech impacts, and learning content stored in typed tables     | `src/shared/constants/noaa-scales.ts`, `impact-table.ts`                   |
| Fail-Safe Resilience              | Timeout-bounded `fetch`, LRU+TTL cache decorator, and deterministic AI fallback  | `src/server/lib/fetch-json.ts`, `resilient.ts`, `gemini-explainer.ts`      |

---

## Run Locally & Verification

```bash
npm install
cp .env.example .env   # optional: add GEMINI_API_KEY
npm run dev:server     # starts API on http://127.0.0.1:8080
npm run dev            # starts Vite dev server on http://127.0.0.1:5173
```

| Variable             | Default                                                        | Purpose                                                   |
| -------------------- | -------------------------------------------------------------- | --------------------------------------------------------- |
| `PORT`               | `8080`                                                         | HTTP server listen port                                   |
| `NODE_ENV`           | `development`                                                  | Runtime mode (`development` \| `production` \| `test`)    |
| `ALLOWED_ORIGINS`    | `""`                                                           | Optional comma-separated extra allowed CORS/Origin values |
| `GEMINI_API_KEY`     | `""`                                                           | Google Gemini API key (empty enables rule-based fallback) |
| `GEMINI_MODELS`      | `gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.5-flash` | Model cascade order                                       |
| `SPACE_WEATHER_MODE` | `live`                                                         | Telemetry provider mode (`live` \| `fixture`)             |

| Check Command        | Scope                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run verify`     | Prettier + ESLint (`0` warnings) + `tsc` + `knip` + Vitest coverage + Vite/tsup build             |
| `npm run test:e2e`   | Playwright desktop (`1440×900`) & Pixel 7 mobile + `@axe-core/playwright` + CSP + security probes |
| `npm run audit:prod` | Production dependency vulnerability audit (`0` vulnerabilities)                                   |

---

## Deploy Commands (Google Cloud Run — Free Tier)

```bash
gcloud run deploy heliosentinel \
  --source . \
  --region asia-south1 \
  --set-secrets GEMINI_API_KEY=GEMINI_API_KEY:latest \
  --min-instances 0 \
  --max-instances 1 \
  --memory 512Mi \
  --cpu-throttling \
  --allow-unauthenticated
```

---

## Project Layout

```text
.github/workflows/   ci.yml, codeql.yml
docs/                DECISIONS.md, AI_PIPELINE.md
e2e/                 observatory.spec.ts
public/              hero-corona.jpg
src/
  client/            App.tsx, components/, config/, hooks/, lib/, pages/, styles/
  server/            app.ts, bootstrap.ts, index.ts, config/, features/, lib/, middleware/, services/, types/
  shared/            constants/, schemas/
tests/               mirrors src/ (17 test files, 44 tests)
```

---

## Sources & License

- **Telemetry & Official Scales:** [NOAA Space Weather Prediction Center (SWPC)](https://www.swpc.noaa.gov/) and GOES Primary X-Ray Sensor feeds.
- **Typography:** Self-hosted `@fontsource-variable` packages (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`, `Noto Sans Devanagari`) under SIL Open Font License 1.1.
- **License:** [MIT](LICENSE)
