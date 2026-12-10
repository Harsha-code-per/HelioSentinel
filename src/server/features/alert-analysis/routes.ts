/**
 * Hono routes for plain-language space-weather alert analysis.
 * Validates request JSON against AlertAnalysisRequestSchema and rejects invalid payloads with 400.
 * @see SECURITY.md
 */
import { Hono } from 'hono';
import { AlertAnalysisRequestSchema } from '../../../shared/schemas/alert-analysis.js';
import { HTTP_STATUS } from '../../config/http.js';
import { AppError } from '../../lib/errors.js';
import type { AlertAnalysisService } from './service.js';

async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return (await request.json()) as unknown;
  } catch (error) {
    throw new AppError(
      HTTP_STATUS.BAD_REQUEST,
      'VALIDATION_ERROR',
      'Request body must be valid JSON.',
    ).withCause(error);
  }
}

/** Mount POST /alert-analysis route backed by AlertAnalysisService. */
export function createAlertAnalysisRoutes(service: AlertAnalysisService): Hono {
  const router = new Hono();

  router.post('/', async (context) => {
    const rawBody = await readJsonBody(context.req.raw);
    const parsed = AlertAnalysisRequestSchema.safeParse(rawBody);
    if (!parsed.success) {
      const issue = parsed.error.issues[0]?.message ?? 'Invalid analysis request payload.';
      throw AppError.badRequest(issue);
    }
    const analysis = await service.analyse(parsed.data);
    return context.json(analysis, HTTP_STATUS.OK);
  });

  return router;
}
