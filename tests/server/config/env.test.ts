import { describe, expect, it } from 'vitest';
import { loadServerEnv } from '../../../src/server/config/env.js';

describe('loadServerEnv', () => {
  it('loads defaults and parses comma-separated origins and models', () => {
    const env = loadServerEnv({
      PORT: '9090',
      NODE_ENV: 'production',
      ALLOWED_ORIGINS: 'https://a.test, https://b.test',
      GEMINI_API_KEY: 'secret-test',
      GEMINI_MODELS: 'gemini-3.5-flash-lite, gemini-3.5-flash',
      SPACE_WEATHER_MODE: 'fixture',
    });
    expect(env.port).toBe(9090);
    expect(env.allowedOrigins).toEqual(['https://a.test', 'https://b.test']);
    expect(env.geminiModels).toEqual(['gemini-3.5-flash-lite', 'gemini-3.5-flash']);
    expect(env.spaceWeatherMode).toBe('fixture');
  });

  it('uses verified default Gemini model chain when optional vars omitted', () => {
    const env = loadServerEnv({});
    expect(env.allowedOrigins).toEqual([]);
    expect(env.geminiModels).toEqual([
      'gemini-3.5-flash-lite',
      'gemini-3.1-flash-lite',
      'gemini-3.5-flash',
    ]);
  });

  it('throws fast on invalid port numbers', () => {
    expect(() => loadServerEnv({ PORT: '99999' })).toThrow();
  });
});
