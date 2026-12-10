import { describe, expect, it } from 'vitest';
import { computeKpChartBars, formatUtcAndLocal } from '../../../src/client/lib/format.js';

describe('client format and chart geometry helpers', () => {
  it('formats UTC timestamps and handles invalid dates gracefully', () => {
    const valid = formatUtcAndLocal('2026-12-10T05:35:00Z');
    expect(valid.utc).toBe('2026-12-10 05:35 UTC');
    const invalid = formatUtcAndLocal('not-a-date');
    expect(invalid.utc).toBe('not-a-date');
  });

  it('computes bounded SVG bars with storm color tones', () => {
    expect(computeKpChartBars([], 600, 200)).toEqual([]);
    const bars = computeKpChartBars(
      [
        { timeTag: '2026-12-10T00:00:00Z', kp: 2, aRunning: 7, stationCount: 8 },
        { timeTag: '2026-12-10T03:00:00Z', kp: 4, aRunning: 18, stationCount: 8 },
        { timeTag: '2026-12-10T06:00:00Z', kp: 6.5, aRunning: 50, stationCount: 8 },
      ],
      680,
      200,
    );
    expect(bars).toHaveLength(3);
    expect(bars[0]?.tone).toBe('ok');
    expect(bars[1]?.tone).toBe('warn');
    expect(bars[2]?.tone).toBe('bad');
  });
});
