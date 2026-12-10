/**
 * Typed application error hierarchy carrying safe client-facing messages and HTTP statuses.
 * Ensures internal details stay in server logs and never leak in HTTP responses.
 * @see SECURITY.md
 */
import type { HttpStatusCode } from '../config/http.js';
import { HTTP_STATUS } from '../config/http.js';

type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'ORIGIN_FORBIDDEN'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'NOT_FOUND'
  | 'UPSTREAM_FAILED'
  | 'INTERNAL_ERROR';

export class AppError extends Error {
  readonly status: HttpStatusCode;
  readonly code: ErrorCode;
  readonly userMessage: string;

  /** Create a safe typed error with an explicit HTTP status and user-safe message. */
  constructor(status: HttpStatusCode, code: ErrorCode, userMessage: string) {
    super(userMessage);
    this.name = 'AppError';
    this.status = status;
    this.code = code;
    this.userMessage = userMessage;
  }

  /** Attach an internal cause without exposing it in userMessage. */
  withCause(cause: unknown): this {
    this.cause = cause;
    return this;
  }

  /** Build a standard 400 validation error. */
  static badRequest(message: string): AppError {
    return new AppError(HTTP_STATUS.BAD_REQUEST, 'VALIDATION_ERROR', message);
  }

  /** Build a standard 403 origin error. */
  static forbidden(message: string): AppError {
    return new AppError(HTTP_STATUS.FORBIDDEN, 'ORIGIN_FORBIDDEN', message);
  }
}
