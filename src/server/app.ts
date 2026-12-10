/**
 * Hono application factory wiring security middleware, API routes, and central error handling.
 * Accepts injected services so HTTP tests run deterministically without network calls.
 * @see CODE_QUALITY.md
 */
import { Hono } from 'hono';
import { compress } from 'hono/compress';
import { HTTP_STATUS } from './config/http.js';
import { createAlertAnalysisRoutes } from './features/alert-analysis/routes.js';
import type { AlertAnalysisService } from './features/alert-analysis/service.js';
import { createSpaceWeatherRoutes } from './features/space-weather/routes.js';
import type { SpaceWeatherService } from './features/space-weather/service.js';
import { createBodyLimitMiddleware } from './middleware/body-limit.js';
import { errorHandler } from './middleware/error-handler.js';
import { createOriginGuard } from './middleware/origin-guard.js';
import { createRateLimiter } from './middleware/rate-limit.js';
import { securityHeadersMiddleware } from './middleware/security-headers.js';

interface AppDependencies {
  readonly allowedOrigins: readonly string[];
  readonly requireOriginHeader?: boolean;
  readonly spaceWeatherService: SpaceWeatherService;
  readonly alertAnalysisService: AlertAnalysisService;
  readonly aiEnabled: boolean;
  readonly spaceWeatherMode: 'live' | 'fixture';
}

/** Construct a configured Hono app with security middleware and API routers. */
export function createApp(deps: AppDependencies): Hono {
  const app = new Hono();

  app.onError(errorHandler);
  app.use('*', compress());
  app.use('*', securityHeadersMiddleware);
  app.use('/api/*', createOriginGuard(deps.allowedOrigins, deps.requireOriginHeader ?? false));
  app.use('/api/*', createBodyLimitMiddleware());

  app.get('/api/health', (context) =>
    context.json(
      {
        status: 'ok',
        service: 'heliosentinel',
        aiEnabled: deps.aiEnabled,
        spaceWeatherMode: deps.spaceWeatherMode,
        timestamp: new Date().toISOString(),
      },
      HTTP_STATUS.OK,
    ),
  );

  app.use('/api/space-weather', createRateLimiter(120, 60_000));
  app.route('/api/space-weather', createSpaceWeatherRoutes(deps.spaceWeatherService));
  app.use('/api/alert-analysis', createRateLimiter());
  app.route('/api/alert-analysis', createAlertAnalysisRoutes(deps.alertAnalysisService));

  app.all('/api/*', (context) =>
    context.json(
      { error: { code: 'NOT_FOUND', message: 'API endpoint not found.' } },
      HTTP_STATUS.NOT_FOUND,
    ),
  );

  return app;
}
