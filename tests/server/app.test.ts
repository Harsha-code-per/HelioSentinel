import { describe, expect, it } from 'vitest';
import { createApp } from '../../src/server/app.js';
import { AlertAnalysisService } from '../../src/server/features/alert-analysis/service.js';
import { FixtureSpaceWeatherProvider } from '../../src/server/features/space-weather/providers/fixture.js';
import { SpaceWeatherService } from '../../src/server/features/space-weather/service.js';
import { GeminiAlertExplainer } from '../../src/server/services/gemini-explainer.js';

function buildTestApp() {
  const swService = new SpaceWeatherService(new FixtureSpaceWeatherProvider());
  const explainer = new GeminiAlertExplainer('', ['gemini-3.5-flash-lite']);
  const analysisService = new AlertAnalysisService(explainer, swService);
  return createApp({
    allowedOrigins: ['http://127.0.0.1:8080'],
    spaceWeatherService: swService,
    alertAnalysisService: analysisService,
    aiEnabled: false,
    spaceWeatherMode: 'fixture',
  });
}

describe('HTTP API endpoints and security headers', () => {
  it('returns 200 with strict CSP headers on health and space-weather endpoints', async () => {
    const app = buildTestApp();
    const health = await app.request('http://127.0.0.1:8080/api/health');
    expect(health.status).toBe(200);
    expect(health.headers.get('content-security-policy')).toContain("default-src 'self'");
    expect(health.headers.get('x-content-type-options')).toBe('nosniff');

    const feed = await app.request('http://127.0.0.1:8080/api/space-weather');
    expect(feed.status).toBe(200);
    const payload = (await feed.json()) as { alerts: unknown[] };
    expect(payload.alerts.length).toBeGreaterThan(0);
  });

  it('handles 200, 400, 403, 404, and 413 status paths cleanly', async () => {
    const app = buildTestApp();

    const valid = await app.request('http://127.0.0.1:8080/api/alert-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://127.0.0.1:8080',
      },
      body: JSON.stringify({
        alertText: 'WATCH: Geomagnetic Storm Category G2 Predicted.',
        audience: 'student',
        language: 'en',
      }),
    });
    expect(valid.status).toBe(200);

    const invalidJson = await app.request('http://127.0.0.1:8080/api/alert-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:8080' },
      body: '{bad',
    });
    expect(invalidJson.status).toBe(400);

    const shortText = await app.request('http://127.0.0.1:8080/api/alert-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:8080' },
      body: JSON.stringify({ alertText: 'short' }),
    });
    expect(shortText.status).toBe(400);

    const crossSite = await app.request('http://127.0.0.1:8080/api/alert-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://attacker.example' },
      body: JSON.stringify({ alertText: 'WATCH: G2 Predicted.' }),
    });
    expect(crossSite.status).toBe(403);

    const missing = await app.request('http://127.0.0.1:8080/api/unknown');
    expect(missing.status).toBe(404);

    const tooLarge = await app.request('http://127.0.0.1:8080/api/alert-analysis', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': '999999',
        Origin: 'http://127.0.0.1:8080',
      },
      body: JSON.stringify({ alertText: 'WATCH: G2 Predicted.' }),
    });
    expect(tooLarge.status).toBe(413);
  });
});
