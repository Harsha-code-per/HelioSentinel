/**
 * Timeout-bounded JSON fetch helper for external space-weather feeds.
 * Enforces AbortSignal.timeout on every upstream call and maps failures to AppError.
 * @see EFFICIENCY.md
 */
import { HTTP_STATUS } from '../config/http.js';
import { SERVER_LIMITS } from '../config/limits.js';
import { AppError } from './errors.js';

/** Fetch JSON from an upstream URL with a strict timeout and status check. */
export async function fetchJsonWithTimeout(
  url: string,
  timeoutMs: number = SERVER_LIMITS.UPSTREAM_FETCH_TIMEOUT_MS,
): Promise<unknown> {
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) {
      throw new AppError(
        HTTP_STATUS.BAD_GATEWAY,
        'UPSTREAM_FAILED',
        `Upstream telemetry responded with status ${String(response.status)}.`,
      );
    }
    return (await response.json()) as unknown;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(
      HTTP_STATUS.BAD_GATEWAY,
      'UPSTREAM_FAILED',
      'Unable to reach upstream space-weather telemetry in time.',
    ).withCause(error);
  }
}
