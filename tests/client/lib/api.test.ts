import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchSpaceWeatherSnapshot, submitAlertAnalysis } from '../../../src/client/lib/api.js';
import { FixtureSpaceWeatherProvider } from '../../../src/server/features/space-weather/providers/fixture.js';

describe('client API module', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('fetches snapshot and throws structured or fallback error messages on failure', async () => {
    const snap = await new FixtureSpaceWeatherProvider().getSnapshot();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(snap), { status: 200 }),
    );
    const loaded = await fetchSpaceWeatherSnapshot();
    expect(loaded.alerts.length).toBeGreaterThan(0);

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Upstream busy' } }), { status: 502 }),
    );
    await expect(fetchSpaceWeatherSnapshot()).rejects.toThrow('Upstream busy');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('bad-gateway', { status: 502 }),
    );
    await expect(fetchSpaceWeatherSnapshot()).rejects.toThrow('Request failed (502)');

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 500 }));
    await expect(
      submitAlertAnalysis({
        alertText: 'WATCH: G2 storm predicted',
        audience: 'student',
        language: 'en',
      }),
    ).rejects.toThrow('Request failed (500)');
  });
});
