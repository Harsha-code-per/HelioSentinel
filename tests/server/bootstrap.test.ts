import { describe, expect, it } from 'vitest';
import { buildServerApp } from '../../src/server/bootstrap.js';

describe('buildServerApp composition root', () => {
  it('wires fixture/live modes and serves fallback text when dist/client is absent', async () => {
    const app = buildServerApp(
      {
        port: 8080,
        nodeEnv: 'test',
        allowedOrigins: [],
        geminiApiKey: '',
        geminiModels: ['gemini-2.5-flash-lite'],
        spaceWeatherMode: 'fixture',
      },
      'nonexistent-dist-dir',
    );
    const health = await app.request('/api/health');
    expect(health.status).toBe(200);
    const spa = await app.request('/');
    expect(spa.status).toBe(200);
    expect(await spa.text()).toContain('HelioSentinel API is running');

    const liveApp = buildServerApp(
      {
        port: 8080,
        nodeEnv: 'production',
        allowedOrigins: [],
        geminiApiKey: 'test-key',
        geminiModels: ['gemini-2.5-flash-lite'],
        spaceWeatherMode: 'live',
      },
      'nonexistent-dist-dir',
    );
    const liveHealth = await liveApp.request('/api/health');
    expect(liveHealth.status).toBe(200);
  });
});
