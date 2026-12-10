import { describe, expect, it } from 'vitest';
import { AlertAnalysisService } from '../../../../src/server/features/alert-analysis/service.js';
import type { AlertExplainerPort } from '../../../../src/server/types/ports.js';

describe('AlertAnalysisService golden pipeline and caching', () => {
  it('preserves deterministic severity levels, caches AI hits, and never caches fallbacks', async () => {
    let callCount = 0;
    let shouldFail = false;

    const fakeExplainer: AlertExplainerPort = {
      explain() {
        callCount += 1;
        if (shouldFail) return Promise.resolve(null);
        return Promise.resolve({
          modelUsed: 'gemini-2.5-flash-lite',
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

    const service = new AlertAnalysisService(fakeExplainer);
    const request = {
      alertText: 'WATCH: Geomagnetic Storm G2 Predicted. Kp 6.',
      audience: 'student' as const,
      language: 'en' as const,
    };

    const first = await service.analyse(request);
    expect(first.provenance.explanationSource).toBe('gemini');
    expect(first.provenance.cached).toBe(false);
    expect(first.severityCode).toBe('G2');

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
          modelUsed: 'gemini-2.5-flash-lite',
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
});
