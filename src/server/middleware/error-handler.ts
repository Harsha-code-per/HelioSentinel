/**
 * Central Hono error handler translating AppError and unexpected errors into safe JSON.
 * Logs internal causes while returning sanitized messages to clients.
 * @see CODE_QUALITY.md
 */
import type { ErrorHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

/** Format any thrown error as a safe JSON envelope with appropriate HTTP status. */
export const errorHandler: ErrorHandler = (error, context) => {
  if (error instanceof AppError) {
    logger.warn('Handled application error', {
      code: error.code,
      status: error.status,
      path: context.req.path,
    });
    return context.json({ error: { code: error.code, message: error.userMessage } }, error.status);
  }
  logger.error('Unhandled server error', {
    path: context.req.path,
    reason: error instanceof Error ? error.message : 'unknown_error',
  });
  return context.json(
    {
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected server error occurred. Please try again.',
      },
    },
    HTTP_STATUS.INTERNAL_ERROR,
  );
};
