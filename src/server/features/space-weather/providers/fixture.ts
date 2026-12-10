/**
 * Fixture SpaceWeatherProvider offering realistic, verified NOAA SWPC sample telemetry.
 * Used in offline tests, local E2E runs, and as a resilient backup when upstream feeds fail.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { SpaceWeatherSnapshot } from '../../../../shared/schemas/space-weather.js';
import type { SpaceWeatherProvider } from '../../../types/ports.js';

const FIXTURE_SNAPSHOT: SpaceWeatherSnapshot = {
  observedAtUtc: '2026-12-10T05:35:00Z',
  solarWindSpeedKms: 412,
  bzGsmNt: -3.2,
  btNt: 6.1,
  latestFlareClass: 'B8.4',
  latestFlareMaxClass: 'C2.1',
  latestFlareTimeUtc: '2026-12-10T05:21:00Z',
  latestKp: 2.33,
  currentScales: {
    r: { scale: 0, text: 'none', minorProb: 15, majorProb: 1 },
    s: { scale: 0, text: 'none', minorProb: 1, majorProb: null },
    g: { scale: 0, text: 'none', minorProb: null, majorProb: null },
  },
  forecastDays: [
    {
      dateStamp: '2026-12-10',
      r: { scale: 0, text: 'none', minorProb: 15, majorProb: 1 },
      s: { scale: 0, text: 'none', minorProb: 1, majorProb: null },
      g: { scale: 0, text: 'none', minorProb: null, majorProb: null },
    },
    {
      dateStamp: '2026-12-11',
      r: { scale: 0, text: 'none', minorProb: 15, majorProb: 1 },
      s: { scale: 0, text: 'none', minorProb: 1, majorProb: null },
      g: { scale: 1, text: 'minor', minorProb: null, majorProb: null },
    },
    {
      dateStamp: '2026-12-12',
      r: { scale: 0, text: 'none', minorProb: 20, majorProb: 5 },
      s: { scale: 0, text: 'none', minorProb: 5, majorProb: null },
      g: { scale: 1, text: 'minor', minorProb: null, majorProb: null },
    },
  ],
  alerts: [
    {
      id: 'swpc-altef3-3787',
      productId: 'EF3A',
      issuedAtUtc: '2026-12-09T05:08:31Z',
      source: 'NOAA SWPC (Sample Dataset)',
      title: 'Electron 2 MeV Integral Flux Alert (Continued)',
      rawMessage:
        'Space Weather Message Code: ALTEF3\nSerial Number: 3787\nIssue Time: 2026 Dec 09 0508 UTC\nCONTINUED ALERT: Electron 2MeV Integral Flux exceeded 1,000 pfu.\nPotential Impacts: Satellite surface charging possible at geostationary orbit.',
      category: 'electron_flux',
      severityScale: 'Advisory',
      provenance: 'observed',
    },
    {
      id: 'swpc-wata20-sample',
      productId: 'WATA20',
      issuedAtUtc: '2026-12-08T18:10:00Z',
      source: 'NOAA SWPC (Sample Dataset)',
      title: 'Geomagnetic Storm Watch: G1–G2 Possible',
      rawMessage:
        'Space Weather Message Code: WATA20\nWATCH: Geomagnetic Storm Category G2 Predicted.\nHighest Storm Level Predicted by Day: Dec 11: G1 (Minor).\nKp expected to reach 5–6 due to coronal hole high-speed stream.',
      category: 'geomagnetic_storm',
      severityScale: 'G2 Watch',
      provenance: 'official_forecast',
    },
    {
      id: 'swpc-alttp2-sample',
      productId: 'ALTTP2',
      issuedAtUtc: '2026-12-08T09:42:00Z',
      source: 'NOAA SWPC (Sample Dataset)',
      title: 'Type II Solar Radio Emission & R1 Flare Summary',
      rawMessage:
        'Space Weather Message Code: ALTTP2\nSUMMARY: Solar X-ray flare reached M1.2 (R1 Minor Radio Blackout).\nEstimated shock velocity: 680 km/s. Minor brief HF radio fadeout on sunlit hemisphere.',
      category: 'radio_blackout',
      severityScale: 'R1 Minor',
      provenance: 'observed',
    },
  ],
  kpTimeline: [
    { timeTag: '2026-12-09T06:00:00Z', kp: 1.67, aRunning: 6, stationCount: 8 },
    { timeTag: '2026-12-09T09:00:00Z', kp: 2.0, aRunning: 7, stationCount: 8 },
    { timeTag: '2026-12-09T12:00:00Z', kp: 2.33, aRunning: 9, stationCount: 8 },
    { timeTag: '2026-12-09T15:00:00Z', kp: 2.67, aRunning: 12, stationCount: 8 },
    { timeTag: '2026-12-09T18:00:00Z', kp: 3.0, aRunning: 15, stationCount: 8 },
    { timeTag: '2026-12-09T21:00:00Z', kp: 2.33, aRunning: 9, stationCount: 8 },
    { timeTag: '2026-12-10T00:00:00Z', kp: 2.0, aRunning: 7, stationCount: 8 },
    { timeTag: '2026-12-10T03:00:00Z', kp: 2.33, aRunning: 9, stationCount: 8 },
  ],
  degradedFeeds: [],
  dataMode: 'fixture',
  sources: ['NOAA Space Weather Prediction Center (Prepared Baseline Snapshot)'],
};

export class FixtureSpaceWeatherProvider implements SpaceWeatherProvider {
  readonly name = 'fixture-swpc';

  /** Return a deep-cloned prepared snapshot so callers cannot mutate shared fixture state. */
  getSnapshot(): Promise<SpaceWeatherSnapshot> {
    return Promise.resolve(structuredClone(FIXTURE_SNAPSHOT));
  }
}
