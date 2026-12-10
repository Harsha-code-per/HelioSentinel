/**
 * Timeout-bounded browser API client communicating with /api/space-weather and /api/alert-analysis.
 * Validates all server payloads with shared Zod schemas before entering React state.
 * @see SECURITY.md
 */
import {
  AlertAnalysisResponseSchema,
  type AlertAnalysisRequest,
  type AlertAnalysisResponse,
} from '../../shared/schemas/alert-analysis.js';
import {
  SpaceWeatherSnapshotSchema,
  type SpaceWeatherSnapshot,
} from '../../shared/schemas/space-weather.js';

const CLIENT_TIMEOUT_MS = 18_000;

async function extractErrorMessage(response: Response): Promise<string> {
  const fallback = `Request failed (${String(response.status)}).`;
  const text = await response.text();
  if (!text) {
    return fallback;
  }
  try {
    const body = JSON.parse(text) as { error?: { message?: string } };
    return body.error?.message ?? fallback;
  } catch (error) {
    const reportReason = error instanceof Error ? error.message : 'non_json_error';
    return `${fallback} (${reportReason})`;
  }
}

/** Fetch current observed and forecast NOAA space-weather snapshot from the backend. */
export async function fetchSpaceWeatherSnapshot(): Promise<SpaceWeatherSnapshot> {
  const response = await fetch('/api/space-weather', {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }
  const json = (await response.json()) as unknown;
  return SpaceWeatherSnapshotSchema.parse(json);
}

/** Submit a space-weather bulletin and audience context for plain-language impact analysis. */
export async function submitAlertAnalysis(
  request: AlertAnalysisRequest,
): Promise<AlertAnalysisResponse> {
  const response = await fetch('/api/alert-analysis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(request),
    signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(await extractErrorMessage(response));
  }
  const json = (await response.json()) as unknown;
  return AlertAnalysisResponseSchema.parse(json);
}
