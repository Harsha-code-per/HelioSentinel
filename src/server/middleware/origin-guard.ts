/**
 * Same-origin CSRF guard for state-changing HTTP methods (POST/PUT/PATCH/DELETE).
 * Malformed or cross-site Origin/Referer headers receive 403 Forbidden, never 500.
 * @see SECURITY.md
 */
import type { Context, MiddlewareHandler } from 'hono';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function parseUrlSafe(raw: string): URL | null {
  try {
    return new URL(raw);
  } catch (error) {
    logger.warn('Rejected malformed origin header', {
      reason: error instanceof Error ? error.message : 'invalid_url',
    });
    return null;
  }
}

function isOriginAllowed(
  url: URL,
  allowedOrigins: readonly string[],
  requestHost: string | undefined,
): boolean {
  return allowedOrigins.includes(url.origin) || Boolean(requestHost && url.host === requestHost);
}

function verifyHeaderOrigin(
  headerValue: string,
  allowedOrigins: readonly string[],
  hostHeader: string | undefined,
): void {
  const parsed = parseUrlSafe(headerValue);
  if (!parsed || !isOriginAllowed(parsed, allowedOrigins, hostHeader)) {
    throw AppError.forbidden('Origin is not permitted for this endpoint.');
  }
}

function validateRequestOrigin(
  context: Context,
  allowedOrigins: readonly string[],
  requireOriginHeader: boolean,
): void {
  const fetchSite = context.req.header('sec-fetch-site');
  if (fetchSite === 'cross-site') {
    throw AppError.forbidden('Cross-site requests are not allowed.');
  }
  const hostHeader = context.req.header('host');
  const originHeader = context.req.header('origin');
  if (originHeader !== undefined) {
    verifyHeaderOrigin(originHeader, allowedOrigins, hostHeader);
    return;
  }
  const refererHeader = context.req.header('referer');
  if (refererHeader !== undefined) {
    verifyHeaderOrigin(refererHeader, allowedOrigins, hostHeader);
    return;
  }
  if (requireOriginHeader && fetchSite !== 'same-origin') {
    throw AppError.forbidden('Origin header is required for state-changing requests.');
  }
}

/** Reject cross-site state-changing requests while allowing verified same-origin callers. */
export function createOriginGuard(
  allowedOrigins: readonly string[],
  requireOriginHeader = false,
): MiddlewareHandler {
  return async (context, next) => {
    if (!SAFE_METHODS.has(context.req.method)) {
      validateRequestOrigin(context, allowedOrigins, requireOriginHeader);
    }
    await next();
  };
}
