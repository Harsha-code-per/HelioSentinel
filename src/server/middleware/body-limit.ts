/**
 * Body-size guard rejecting oversized JSON payloads before parsing.
 * Checks both declared Content-Length and actual streamed bytes for chunked requests.
 * @see SECURITY.md
 */
import type { MiddlewareHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { SERVER_LIMITS } from '../config/limits.js';
import { AppError } from '../lib/errors.js';

const METHODS_WITH_BODY = new Set(['POST', 'PUT', 'PATCH']);

function throwPayloadTooLarge(): never {
  throw new AppError(
    HTTP_STATUS.PAYLOAD_TOO_LARGE,
    'PAYLOAD_TOO_LARGE',
    'Request payload exceeds the maximum allowed size.',
  );
}

async function exceedsStreamLimit(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
): Promise<boolean> {
  const reader = body.getReader();
  let totalBytes = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) {
        return false;
      }
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        return true;
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Reject payloads exceeding maxBytes via Content-Length or chunked stream inspection. */
export function createBodyLimitMiddleware(
  maxBytes: number = SERVER_LIMITS.REQUEST_BODY_MAX_BYTES,
): MiddlewareHandler {
  return async (context, next) => {
    const declaredLength = Number(context.req.header('content-length') ?? '0');
    if (Number.isFinite(declaredLength) && declaredLength > maxBytes) {
      throwPayloadTooLarge();
    }
    if (METHODS_WITH_BODY.has(context.req.method) && context.req.raw.body) {
      const cloned = context.req.raw.clone();
      if (cloned.body && (await exceedsStreamLimit(cloned.body, maxBytes))) {
        throwPayloadTooLarge();
      }
    }
    await next();
  };
}
