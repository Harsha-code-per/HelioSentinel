import { afterEach, describe, expect, it, vi } from 'vitest';
import { FixtureSpaceWeatherProvider } from '../../../../src/server/features/space-weather/providers/fixture.js';
import { NoaaSwpcProvider } from '../../../../src/server/features/space-weather/providers/noaa-swpc.js';
import { ResilientSpaceWeatherProvider } from '../../../../src/server/features/space-weather/providers/resilient.js';
import { SpaceWeatherService } from '../../../../src/server/features/space-weather/service.js';
import { LruTtlCache } from '../../../../src/server/lib/cache.js';

describe('SpaceWeather providers and service', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('caches live snapshots and falls back to fixture when upstream throws', async () => {
    const fixture = new FixtureSpaceWeatherProvider();
    let failPrimary = false;
    const primary = {
      name: 'mock-primary',
      async getSnapshot() {
        if (failPrimary) {
          throw new Error('upstream down');
        }
        const snap = await fixture.getSnapshot();
        return { ...snap, dataMode: 'live' as const };
      },
    };

    const cache = new LruTtlCache<Awaited<ReturnType<typeof fixture.getSnapshot>>>(4, 60_000);
    const resilient = new ResilientSpaceWeatherProvider(primary, fixture, cache);
    const first = await resilient.getSnapshot();
    expect(first.dataMode).toBe('live');

    const second = await resilient.getSnapshot();
    expect(second.dataMode).toBe('cached');

    failPrimary = true;
    const coldResilient = new ResilientSpaceWeatherProvider(
      primary,
      fixture,
      new LruTtlCache(4, 60_000),
    );
    const fallbackSnap = await coldResilient.getSnapshot();
    expect(fallbackSnap.dataMode).toBe('fixture');
  });

  it('normalizes live NOAA SWPC responses via NoaaSwpcProvider', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      let url = '';
      if (typeof input === 'string') {
        url = input;
      } else if (input instanceof URL) {
        url = input.href;
      } else {
        url = input.url;
      }
      if (url.includes('noaa-scales')) {
        return Promise.resolve(
          new Response(JSON.stringify({ '0': { DateStamp: '2026-12-10', TimeStamp: '05:35:00' } })),
        );
      }
      if (url.includes('alerts')) {
        return Promise.resolve(new Response(JSON.stringify([])));
      }
      if (url.includes('solar-wind-speed')) {
        return Promise.resolve(new Response(JSON.stringify([{ proton_speed: 440 }])));
      }
      if (url.includes('solar-wind-mag-field')) {
        return Promise.resolve(new Response(JSON.stringify([{ bz_gsm: -2, bt: 5 }])));
      }
      if (url.includes('xray-flares')) {
        return Promise.resolve(
          new Response(JSON.stringify([{ current_class: 'C1.1', max_class: 'C3.0' }])),
        );
      }
      return Promise.resolve(
        new Response(
          JSON.stringify([
            { time_tag: '2026-12-10T03:00:00Z', Kp: 3, a_running: 12, station_count: 8 },
          ]),
        ),
      );
    });

    const service = new SpaceWeatherService(new NoaaSwpcProvider());
    const snap = await service.getSnapshot();
    expect(snap.solarWindSpeedKms).toBe(440);
    expect(snap.latestFlareClass).toBe('C1.1');
    expect(snap.latestKp).toBe(3);
    expect(await service.getAlertById('missing')).toBeUndefined();
  });

  it('degrades gracefully when optional auxiliary NOAA feeds fail', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) => {
      const url = typeof input === 'string' ? input : (input as Request).url;
      if (url.includes('noaa-scales')) {
        return Promise.resolve(
          new Response(JSON.stringify({ '0': { DateStamp: '2026-12-10', TimeStamp: '05:35:00' } })),
        );
      }
      if (url.includes('alerts')) {
        return Promise.resolve(new Response(JSON.stringify([])));
      }
      return Promise.reject(new Error('aux timeout'));
    });
    const service = new SpaceWeatherService(new NoaaSwpcProvider());
    const snap = await service.getSnapshot();
    expect(snap.solarWindSpeedKms).toBeNull();
    expect(snap.bzGsmNt).toBeNull();
    expect(snap.btNt).toBeNull();
    expect(snap.latestKp).toBeNull();
    expect(snap.latestFlareClass).toBe('Unavailable');
    expect(snap.degradedFeeds).toEqual([
      'solar-wind-speed',
      'solar-wind-mag-field',
      'goes-xray-flares',
      'kp-index',
    ]);
  });
});
