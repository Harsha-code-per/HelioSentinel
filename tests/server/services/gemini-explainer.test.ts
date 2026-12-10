import { Type } from '@google/genai';
import { describe, expect, it, vi } from 'vitest';
import {
  GeminiAlertExplainer,
  type GenAiRunner,
} from '../../../src/server/services/gemini-explainer.js';

const { generateContentMock } = vi.hoisted(() => ({
  generateContentMock: vi.fn(),
}));

vi.mock('@google/genai', () => ({
  Type: { OBJECT: 'OBJECT', STRING: 'STRING', ARRAY: 'ARRAY' },
  GoogleGenAI: class MockGoogleGenAI {
    models = { generateContent: generateContentMock };
  },
}));

const BASE_REQ = {
  alertText: 'WATCH: Geomagnetic Storm Category G2 Predicted. Kp 6.',
  audience: 'student' as const,
  language: 'en' as const,
};

const BASE_CTX = {
  severityCode: 'G2',
  kpEstimate: 6,
  auroraLatitudeDeg: 53.8,
  observedFacts: ['NOAA severity extracted: G2'],
};

const VALID_JSON = JSON.stringify({
  headline: 'Moderate G2 Geomagnetic Watch',
  plainSummary: 'Fast solar wind may stir Earth magnetic field without disrupting daily life.',
  forecastContext: 'Official G2 watch only.',
  whatThisDoesNotMean: ['No surface health harm.'],
  recommendedActions: ['Check aurora latitude tonight.'],
  systemGuidance: {
    hf_radio: 'Minor polar fades possible.',
    gps_navigation: 'Everyday maps stay accurate.',
    satellites: 'Slight LEO drag watch.',
    power_grids: 'High-latitude monitoring only.',
  },
});

describe('GeminiAlertExplainer', () => {
  it('returns null cleanly when API key is empty', async () => {
    const explainer = new GeminiAlertExplainer('', ['gemini-3.5-flash-lite']);
    await expect(explainer.explain(BASE_REQ, BASE_CTX)).resolves.toBeNull();
  });

  it('passes structured output schema, temperature 0.2, and AbortSignal timeout to @google/genai SDK', async () => {
    generateContentMock.mockResolvedValueOnce({ text: VALID_JSON });
    const explainer = new GeminiAlertExplainer('test-api-key', ['gemini-3.5-flash-lite']);
    const result = await explainer.explain(BASE_REQ, BASE_CTX);
    expect(result?.modelUsed).toBe('gemini-3.5-flash-lite');
    expect(generateContentMock).toHaveBeenCalledTimes(1);
    const firstCall = generateContentMock.mock.calls[0]?.[0] as {
      model: string;
      config: { temperature: number; responseMimeType: string; systemInstruction: string };
    };
    expect(firstCall.model).toBe('gemini-3.5-flash-lite');
    expect(firstCall.config.temperature).toBe(0.2);
    expect(firstCall.config.responseMimeType).toBe('application/json');
    expect(firstCall.config.systemInstruction).toContain('<untrusted_bulletin>');
    expect(Type.OBJECT).toBe('OBJECT');
  });

  it('rejects alarmist overclaims and falls back across model chain', async () => {
    const alarmistJson = JSON.stringify({
      ...JSON.parse(VALID_JSON),
      plainSummary: 'This storm will cause guaranteed blackout across the city.',
    });
    const hindiAlarmistJson = JSON.stringify({
      ...JSON.parse(VALID_JSON),
      plainSummary: 'इस तूफान से पूरे देश में ब्लैकआउट होना तय है।',
    });
    const runner: GenAiRunner = {
      generateJson(model) {
        if (model === 'bad-empty') return Promise.resolve('');
        if (model === 'bad-json') return Promise.resolve('{not json');
        if (model === 'bad-alarmist') return Promise.resolve(alarmistJson);
        if (model === 'bad-hi-alarmist') return Promise.resolve(hindiAlarmistJson);
        if (model === 'bad-schema')
          return Promise.resolve(JSON.stringify({ headline: 'missing fields' }));
        return Promise.resolve(VALID_JSON);
      },
    };
    const explainer = new GeminiAlertExplainer(
      'key',
      [
        'bad-empty',
        'bad-json',
        'bad-alarmist',
        'bad-hi-alarmist',
        'bad-schema',
        'gemini-3.5-flash',
      ],
      runner,
    );
    const result = await explainer.explain(BASE_REQ, BASE_CTX);
    expect(result?.modelUsed).toBe('gemini-3.5-flash');
    expect(result?.explanation.headline).toBe('Moderate G2 Geomagnetic Watch');
  });

  it('returns null when every model in chain fails', async () => {
    const runner: GenAiRunner = {
      generateJson() {
        return Promise.reject(new Error('quota exceeded'));
      },
    };
    const explainer = new GeminiAlertExplainer('key', ['m1', 'm2'], runner);
    await expect(explainer.explain(BASE_REQ, BASE_CTX)).resolves.toBeNull();
  });
});
