import { describe, expect, it } from 'vitest';
import {
  buildDeterministicAnalysis,
  computeAuroraLatitude,
  evaluateSystemImpacts,
  parseBulletinSignals,
} from '../../../../src/server/features/alert-analysis/engine.js';

describe('alert-analysis deterministic engine', () => {
  it('extracts G2/R1 scales, Kp, and solar wind while keeping aurora latitude bounded', () => {
    const signals = parseBulletinSignals({
      alertText:
        'WATCH: Geomagnetic Storm Category G2 Predicted. Kp expected to reach 6. Solar wind 640 km/s. M1.2 flare R1.',
      audience: 'astronomer',
      language: 'en',
    });
    expect(signals.gScale).toBe(2);
    expect(signals.rScale).toBe(1);
    expect(signals.kpEstimate).toBe(6);
    expect(signals.solarWindKms).toBe(640);
    expect(signals.severityCode).toBe('G2 / R1');
    expect(signals.auroraLatitudeDeg).toBe(computeAuroraLatitude(6));
    expect(computeAuroraLatitude(9)).toBeGreaterThanOrEqual(35);
  });

  it('keeps quiet negative bulletins at nominal across all four everyday systems', () => {
    const signals = parseBulletinSignals({
      alertText: 'Quiet solar conditions today. Solar wind 360 km/s, Kp 1.5, no storms.',
      audience: 'student',
      language: 'en',
    });
    expect(signals.severityCode).toBe('Quiet (G0/R0/S0)');
    const impacts = evaluateSystemImpacts(signals, 'en');
    expect(impacts).toHaveLength(4);
    expect(impacts.every((item) => item.level === 'nominal')).toBe(true);
  });

  it('produces localized Hindi output and preserves non-alarmist safety boundaries', () => {
    const signals = parseBulletinSignals({
      alertText: 'ALERT: Strong G3 Geomagnetic Storm observed. Kp 7.',
      audience: 'navigator',
      language: 'hi',
    });
    const analysis = buildDeterministicAnalysis(
      {
        alertText: 'ALERT: Strong G3 Geomagnetic Storm observed. Kp 7.',
        audience: 'navigator',
        language: 'hi',
      },
      signals,
    );
    expect(analysis.provenance.explanationSource).toBe('deterministic_rules');
    expect(analysis.whatThisDoesNotMean).toHaveLength(3);
    expect(analysis.headline).toContain('G3');
  });

  it('handles S3 radiation storms, R4 flares, Kp 4 unsettled, and scale overrides', () => {
    const signals = parseBulletinSignals({
      alertText: 'ALERT: S3 Proton storm and R4 flare with ALTEF3 electron flux.',
      audience: 'educator',
      language: 'en',
      observedScaleOverride: { kp: 4, gScale: 4, rScale: 4, sScale: 3, solarWindKms: 720 },
    });
    expect(signals.severityCode).toBe('G4 / R4 / S3');
    const impacts = evaluateSystemImpacts(signals, 'en');
    expect(impacts.every((item) => item.level === 'elevated')).toBe(true);

    const unsettled = parseBulletinSignals({
      alertText: 'Kp 4.2 unsettled solar wind 480 km/s',
      audience: 'student',
      language: 'en',
    });
    const unsettledImpacts = evaluateSystemImpacts(unsettled, 'en');
    expect(unsettledImpacts.find((i) => i.system === 'gps_navigation')?.level).toBe('watch');

    const hiWatchSignals = parseBulletinSignals({
      alertText: 'WATCH: G1 geomagnetic watch and R2 flare predicted.',
      audience: 'student',
      language: 'hi',
    });
    const hiWatch = buildDeterministicAnalysis(
      {
        alertText: 'WATCH: G1 geomagnetic watch and R2 flare predicted.',
        audience: 'student',
        language: 'hi',
      },
      hiWatchSignals,
    );
    expect(hiWatch.forecastContext).toContain('पूर्वानुमान');

    const fastWind = parseBulletinSignals({
      alertText: 'Coronal hole high-speed stream observed at 720 km/s with quiet G0/Kp 2.',
      audience: 'navigator',
      language: 'en',
    });
    const fastWindImpacts = evaluateSystemImpacts(fastWind, 'en');
    expect(fastWindImpacts.find((i) => i.system === 'satellites')?.level).toBe('caution');
    expect(fastWindImpacts.find((i) => i.system === 'gps_navigation')?.level).toBe('caution');

    const naturalKp = parseBulletinSignals({
      alertText: 'WATCH: Kp expected to reach 7 tonight without explicit scale tag.',
      audience: 'student',
      language: 'en',
    });
    expect(naturalKp.kpEstimate).toBe(7);
  });
});
