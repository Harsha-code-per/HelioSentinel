/**
 * Hono routes for live/cached/fixture space-weather telemetry feeds.
 * @see PROBLEM_ALIGNMENT.md
 */
import { Hono } from 'hono';
import { HTTP_STATUS } from '../../config/http.js';
import type { SpaceWeatherService } from './service.js';

/** Mount GET /space-weather route backed by SpaceWeatherService. */
export function createSpaceWeatherRoutes(service: SpaceWeatherService): Hono {
  const router = new Hono();

  router.get('/', async (context) => {
    const snapshot = await service.getSnapshot();
    return context.json(snapshot, HTTP_STATUS.OK);
  });

  return router;
}
