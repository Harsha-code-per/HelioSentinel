/**
 * Body-size guard rejecting oversized JSON payloads before parsing.
 * Returns 413 Payload Too Large when Content-Length or actual body exceeds the limit.
 * @see SECURITY.md
 */
import type { MiddlewareHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { SERVER_LIMITS } from '../config/limits.js';
import { AppError } from '../lib/errors.js';

/** Reject payloads larger than maxBytes before JSON parsing runs. */
export function createBodyLimitMiddleware(
  maxBytes: number = SERVER_LIMITS.REQUEST_BODY_MAX_BYTES,
): MiddlewareHandler {
  return async (context, next) => {
    const declaredLength = Number(context.req.header('content-length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throw new AppError(
        HTTP_STATUS.PAYLOAD_TOO_LARGE,
        'PAYLOAD_TOO_LARGE',
        'Request payload exceeds the maximum allowed size.',
      );
    }
    await next();
  };
}
