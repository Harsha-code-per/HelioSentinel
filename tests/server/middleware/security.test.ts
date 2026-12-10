import { Hono } from 'hono';
import { describe, expect, it } from 'vitest';
import { errorHandler } from '../../../src/server/middleware/error-handler.js';
import { createOriginGuard } from '../../../src/server/middleware/origin-guard.js';
import { createRateLimiter, extractClientIp } from '../../../src/server/middleware/rate-limit.js';

describe('security middleware', () => {
  it('extracts last forwarded proxy hop for trusted client IP', () => {
    expect(extractClientIp(undefined)).toBe('local');
    expect(extractClientIp('1.1.1.1, 203.0.113.9')).toBe('203.0.113.9');
  });

  it('rejects malformed or cross-site origin headers with 403', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.use('*', createOriginGuard(['http://127.0.0.1:8080']));
    app.post('/test', (c) => c.json({ ok: true }));

    const badOrigin = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { Origin: 'not-a-valid-url' },
    });
    expect(badOrigin.status).toBe(403);

    const evilOrigin = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { Origin: 'https://evil.example' },
    });
    expect(evilOrigin.status).toBe(403);

    const crossSiteFetch = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { 'Sec-Fetch-Site': 'cross-site' },
    });
    expect(crossSiteFetch.status).toBe(403);

    const badReferer = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { Referer: 'https://evil.example/attack' },
    });
    expect(badReferer.status).toBe(403);

    const malformedReferer = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { Referer: 'not-a-valid-referer' },
    });
    expect(malformedReferer.status).toBe(403);

    const sameOrigin = await app.request('http://127.0.0.1:8080/test', {
      method: 'POST',
      headers: { Origin: 'http://127.0.0.1:8080' },
    });
    expect(sameOrigin.status).toBe(200);
  });

  it('enforces per-IP rate limits and resets after window expires', async () => {
    let now = 1000;
    const app = new Hono();
    app.onError(errorHandler);
    app.use(
      '*',
      createRateLimiter(2, 10_000, () => now),
    );
    app.post('/hit', (c) => c.json({ ok: true }));

    const headers = { 'X-Forwarded-For': '198.51.100.4' };
    expect((await app.request('/hit', { method: 'POST', headers })).status).toBe(200);
    expect((await app.request('/hit', { method: 'POST', headers })).status).toBe(200);
    expect((await app.request('/hit', { method: 'POST', headers })).status).toBe(429);

    now += 11_000;
    expect((await app.request('/hit', { method: 'POST', headers })).status).toBe(200);
  });

  it('returns safe 500 JSON for unexpected unhandled errors without leaking details', async () => {
    const app = new Hono();
    app.onError(errorHandler);
    app.get('/boom', () => {
      throw new Error('internal secret detail');
    });
    const res = await app.request('/boom');
    expect(res.status).toBe(500);
    const body = (await res.json()) as { error: { code: string; message: string } };
    expect(body.error.code).toBe('INTERNAL_ERROR');
    expect(body.error.message).not.toContain('secret detail');
  });
});
