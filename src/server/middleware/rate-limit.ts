/**
 * Per-client-IP rate limiter using the last trusted proxy hop in X-Forwarded-For.
 * Uses bounded oldest/expired bucket eviction so no single caller can flush other IPs.
 * @see SECURITY.md
 */
import type { MiddlewareHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { SERVER_LIMITS } from '../config/limits.js';
import { AppError } from '../lib/errors.js';

interface RateBucket {
  count: number;
  resetAtMs: number;
}

const MAX_TRACKED_IPS = 1000;

/** Extract the trusted client IP (last hop appended by Cloud Run / reverse proxy). */
export function extractClientIp(forwardedFor: string | undefined): string {
  if (!forwardedFor) {
    return 'local';
  }
  const parts = forwardedFor
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part.length > 0);
  return parts.at(-1) ?? 'local';
}

function makeRoomInBuckets(buckets: Map<string, RateBucket>, currentMs: number): void {
  for (const [key, entry] of buckets) {
    if (entry.resetAtMs <= currentMs) {
      buckets.delete(key);
    }
  }
  if (buckets.size >= MAX_TRACKED_IPS) {
    const oldestKey = buckets.keys().next().value;
    if (oldestKey !== undefined) {
      buckets.delete(oldestKey);
    }
  }
}

/** Create an in-memory fixed-window rate limiter middleware. */
export function createRateLimiter(
  maxRequests: number = SERVER_LIMITS.RATE_LIMIT_MAX_REQUESTS,
  windowMs: number = SERVER_LIMITS.RATE_LIMIT_WINDOW_MS,
  now: () => number = () => Date.now(),
): MiddlewareHandler {
  const buckets = new Map<string, RateBucket>();

  return async (context, next) => {
    const ip = extractClientIp(context.req.header('x-forwarded-for'));
    const currentMs = now();
    const existing = buckets.get(ip);
    if (!existing || existing.resetAtMs <= currentMs) {
      buckets.delete(ip);
      makeRoomInBuckets(buckets, currentMs);
      buckets.set(ip, { count: 1, resetAtMs: currentMs + windowMs });
      await next();
      return;
    }
    if (existing.count >= maxRequests) {
      throw new AppError(
        HTTP_STATUS.TOO_MANY_REQUESTS,
        'RATE_LIMITED',
        'Too many requests. Please wait a moment before analysing another alert.',
      );
    }
    existing.count += 1;
    buckets.delete(ip);
    buckets.set(ip, existing);
    await next();
  };
}
