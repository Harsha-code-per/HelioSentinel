import { describe, expect, it } from 'vitest';
import { AlertAnalysisService } from '../../../../src/server/features/alert-analysis/service.js';
import { FixtureSpaceWeatherProvider } from '../../../../src/server/features/space-weather/providers/fixture.js';
import { SpaceWeatherService } from '../../../../src/server/features/space-weather/service.js';
import type { AlertExplainerPort } from '../../../../src/server/types/ports.js';

describe('AlertAnalysisService golden pipeline, alertId grounding, and caching', () => {
  it('preserves deterministic severity levels, caches AI hits, and never caches fallbacks', async () => {
    let callCount = 0;
    let shouldFail = false;

    const fakeExplainer: AlertExplainerPort = {
      explain() {
        callCount += 1;
        if (shouldFail) return Promise.resolve(null);
        return Promise.resolve({
          modelUsed: 'gemini-3.5-flash-lite',
          explanation: {
            headline: 'G2 Watch Explained Simply',
            plainSummary: 'High-speed solar wind could brighten auroras at mid-high latitudes.',
            forecastContext: 'Watch issued by NOAA SWPC.',
            whatThisDoesNotMean: ['No guaranteed local outage.'],
            recommendedActions: ['Check aurora oval map.'],
            systemGuidance: {
              hf_radio: 'Brief polar attenuation possible.',
              gps_navigation: 'Normal consumer accuracy.',
              satellites: 'Minor drag increase.',
              power_grids: 'Routine high-latitude monitoring.',
            },
          },
        });
      },
    };

    const swService = new SpaceWeatherService(new FixtureSpaceWeatherProvider());
    const service = new AlertAnalysisService(fakeExplainer, swService);
    const request = {
      alertText: 'WATCH: Geomagnetic Storm G2 Predicted. Kp 6.',
      alertId: 'swpc-wata20-sample',
      audience: 'student' as const,
      language: 'en' as const,
    };

    const first = await service.analyse(request);
    expect(first.provenance.explanationSource).toBe('gemini');
    expect(first.provenance.cached).toBe(false);
    expect(first.severityCode).toBe('G2');
    expect(first.observedFacts.some((fact) => fact.includes('swpc-wata20-sample'))).toBe(true);
    expect(first.whatThisDoesNotMean.some((item) => item.includes('human health risks'))).toBe(
      true,
    );

    const second = await service.analyse(request);
    expect(second.provenance.cached).toBe(true);
    expect(callCount).toBe(1);

    shouldFail = true;
    const fallbackReq = { ...request, audience: 'educator' as const };
    const fallbackRes = await service.analyse(fallbackReq);
    expect(fallbackRes.provenance.explanationSource).toBe('deterministic_rules');

    shouldFail = false;
    const recovered = await service.analyse(fallbackReq);
    expect(recovered.provenance.explanationSource).toBe('gemini');

    const minimalAiService = new AlertAnalysisService({
      explain: () =>
        Promise.resolve({
          modelUsed: 'gemini-3.5-flash-lite',
          explanation: {
            headline: 'Minimal AI',
            plainSummary: 'Quiet day.',
            forecastContext: 'None.',
            whatThisDoesNotMean: [],
            recommendedActions: [],
            systemGuidance: { hf_radio: '', gps_navigation: '', satellites: '', power_grids: '' },
          },
        }),
    });
    const mergedFallbackArrays = await minimalAiService.analyse({
      alertText: 'Quiet solar conditions today.',
      audience: 'student',
      language: 'en',
    });
    expect(mergedFallbackArrays.whatThisDoesNotMean.length).toBeGreaterThan(0);
    expect(mergedFallbackArrays.recommendedActions.length).toBeGreaterThan(0);
  });

  it('passes golden evaluation suite across solar scales without exaggeration or lookup crashes', async () => {
    const failingLookup = {
      getAlertById() {
        return Promise.reject(new Error('temporary snapshot timeout'));
      },
    };
    const service = new AlertAnalysisService(
      { explain: () => Promise.resolve(null) },
      failingLookup,
    );

    const goldenCases = [
      {
        text: 'WARNING: Geomagnetic Storm Category G3 Strong. Kp 7 observed at high latitudes.',
        expectedScale: 'G3',
        expectedGrid: 'elevated',
      },
      {
        text: 'SUMMARY: M5.4 X-ray flare produced R2 Moderate Radio Blackout on sunlit paths.',
        expectedScale: 'R2',
        expectedGrid: 'nominal',
      },
      {
        text: 'WARNING: S2 Moderate Solar Radiation Storm detected with 10 MeV proton flux.',
        expectedScale: 'S2',
        expectedGrid: 'nominal',
      },
      {
        text: 'Routine quiet background solar wind at 370 km/s with no active storms.',
        expectedScale: 'Quiet (G0/R0/S0)',
        expectedGrid: 'nominal',
      },
    ] as const;

    for (const item of goldenCases) {
      const en = await service.analyse({
        alertText: item.text,
        alertId: 'swpc-lookup-resilient',
        audience: 'navigator',
        language: 'en',
      });
      expect(en.severityCode).toBe(item.expectedScale);
      expect(en.systemImpacts.find((s) => s.system === 'power_grids')?.level).toBe(
        item.expectedGrid,
      );
      expect(en.whatThisDoesNotMean.length).toBeGreaterThanOrEqual(2);

      const hi = await service.analyse({
        alertText: item.text,
        audience: 'navigator',
        language: 'hi',
      });
      expect(hi.severityCode).toBe(item.expectedScale);
      expect(hi.plainSummary).toMatch(/[\u0900-\u097F]/);
    }
  });
});
