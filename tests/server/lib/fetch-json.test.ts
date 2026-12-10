import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppError } from '../../../src/server/lib/errors.js';
import { fetchJsonWithTimeout } from '../../../src/server/lib/fetch-json.js';
import { logger } from '../../../src/server/lib/logger.js';

describe('fetchJsonWithTimeout and logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('parses JSON cleanly on 200 OK', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    await expect(fetchJsonWithTimeout('https://example.test/feed.json', 2000)).resolves.toEqual({
      ok: true,
    });
  });

  it('throws AppError 502 on non-OK status or network error', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('bad', { status: 503 }));
    await expect(
      fetchJsonWithTimeout('https://example.test/fail.json', 2000),
    ).rejects.toBeInstanceOf(AppError);

    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('timeout'));
    await expect(fetchJsonWithTimeout('https://example.test/timeout.json', 2000)).rejects.toThrow(
      'Unable to reach upstream space-weather telemetry in time.',
    );
  });

  it('logs structured JSON across severity levels', () => {
    const infoSpy = vi.spyOn(console, 'info').mockImplementation(() => undefined);
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    logger.debug('dbg', { step: 1 });
    logger.info('inf', { ok: true });
    logger.warn('wrn');
    logger.error('err', { code: 'E' });
    expect(infoSpy).toHaveBeenCalledTimes(2);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });
});
