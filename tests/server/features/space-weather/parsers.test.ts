import { describe, expect, it } from 'vitest';
import {
  parseKpTimeline,
  parseNoaaAlerts,
  parseNoaaScales,
} from '../../../../src/server/features/space-weather/providers/parsers.js';

describe('NOAA SWPC parsers', () => {
  it('parses current scales and 3-day forecasts with bounds clamping', () => {
    const parsed = parseNoaaScales({
      '0': {
        DateStamp: '2026-12-10',
        TimeStamp: '05:35:00',
        R: { Scale: '1', Text: 'minor', MinorProb: '25', MajorProb: '5' },
        S: { Scale: '0', Text: 'none', Prob: '1' },
        G: { Scale: '9', Text: 'extreme' },
      },
      '1': {
        DateStamp: '2026-12-11',
        R: { Scale: '0', Text: 'none', MinorProb: '15', MajorProb: '1' },
        S: { Scale: '0', Text: 'none', Prob: '1' },
        G: { Scale: '2', Text: 'moderate' },
      },
    });
    expect(parsed.observedAtUtc).toBe('2026-12-10T05:35:00Z');
    expect(parsed.currentScales.r.scale).toBe(1);
    expect(parsed.currentScales.r.minorProb).toBe(25);
    expect(parsed.currentScales.g.scale).toBe(5);
    expect(parsed.forecastDays).toHaveLength(1);
    expect(parsed.forecastDays[0]?.g.scale).toBe(2);
  });

  it('classifies alerts across categories and distinguishes forecast watches', () => {
    const alerts = parseNoaaAlerts(
      [
        {
          product_id: 'WATA20',
          issue_datetime: '2026-12-10 04:00:00',
          message: 'WATCH: Geomagnetic Storm Category G2 Predicted.',
        },
        {
          product_id: 'EF3A',
          issue_datetime: '2026-12-09 05:00:00',
          message: 'CONTINUED ALERT: Electron 2MeV Integral Flux exceeded 1,000 pfu',
        },
        {
          product_id: 'ALTTP2',
          issue_datetime: '2026-12-09 01:00:00',
          message: 'ALERT: X-ray Radio Blackout R3 observed.',
        },
        {
          product_id: 'ALTPX1',
          issue_datetime: '2026-12-08 23:00:00',
          message: 'ALERT: Proton S2 radiation storm.',
        },
      ],
      10,
    );
    expect(alerts[0]?.category).toBe('geomagnetic_storm');
    expect(alerts[0]?.provenance).toBe('official_forecast');
    expect(alerts[1]?.category).toBe('electron_flux');
    expect(alerts[2]?.category).toBe('radio_blackout');
    expect(alerts[3]?.category).toBe('radiation_storm');
  });

  it('parses Kp timeline and clamps invalid numbers safely', () => {
    const timeline = parseKpTimeline(
      [
        { time_tag: '2026-12-10T00:00:00', Kp: 12, a_running: -4, station_count: 8 },
        { time_tag: '2026-12-10T03:00:00Z', Kp: 2.33, a_running: 9, station_count: 8 },
      ],
      5,
    );
    expect(timeline).toHaveLength(2);
    expect(timeline[0]?.kp).toBe(9);
    expect(timeline[0]?.aRunning).toBe(0);
    expect(timeline[1]?.timeTag).toBe('2026-12-10T03:00:00Z');
  });

  it('handles non-array and empty fields safely', () => {
    expect(parseNoaaAlerts(null, 5)).toEqual([]);
    expect(parseKpTimeline('bad', 5)).toEqual([]);
    const scales = parseNoaaScales(null);
    expect(scales.currentScales.r.scale).toBe(0);
    const summaryAlerts = parseNoaaAlerts([{ product_id: 'SUM1', message: 'Routine summary.' }], 5);
    expect(summaryAlerts[0]?.category).toBe('summary');
  });
});
