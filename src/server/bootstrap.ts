/**
 * Composition root wiring validated server environment, SpaceWeatherProvider, Gemini explainer, and static serving.
 * @see CODE_QUALITY.md
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Hono } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.js';
import type { ServerEnv } from './config/env.js';
import { AlertAnalysisService } from './features/alert-analysis/service.js';
import { FixtureSpaceWeatherProvider } from './features/space-weather/providers/fixture.js';
import { NoaaSwpcProvider } from './features/space-weather/providers/noaa-swpc.js';
import { ResilientSpaceWeatherProvider } from './features/space-weather/providers/resilient.js';
import { SpaceWeatherService } from './features/space-weather/service.js';
import { logger } from './lib/logger.js';
import { GeminiAlertExplainer } from './services/gemini-explainer.js';

function mountStaticClient(app: Hono, clientDir: string): void {
  let cachedIndexHtml: string | null = null;
  try {
    cachedIndexHtml = readFileSync(resolve(process.cwd(), clientDir, 'index.html'), 'utf8');
  } catch (error) {
    logger.warn('Built client index.html not found; API-only mode', {
      reason: error instanceof Error ? error.message : 'missing_dist',
    });
  }

  app.use('/assets/*', async (context, next) => {
    await next();
    context.header('Cache-Control', 'public, max-age=31536000, immutable');
  });

  app.use('/*', serveStatic({ root: `./${clientDir}` }));

  app.get('*', (context) => {
    if (cachedIndexHtml !== null) {
      return context.html(cachedIndexHtml);
    }
    return context.text('HelioSentinel API is running. Build client assets with npm run build.');
  });
}

/** Build the complete Hono server with API routes and static client serving. */
export function buildServerApp(env: ServerEnv, clientDir = 'dist/client'): Hono {
  const fixtureProvider = new FixtureSpaceWeatherProvider();
  const spaceWeatherProvider =
    env.spaceWeatherMode === 'fixture'
      ? fixtureProvider
      : new ResilientSpaceWeatherProvider(new NoaaSwpcProvider(), fixtureProvider);

  const spaceWeatherService = new SpaceWeatherService(spaceWeatherProvider);
  const app = createApp({
    allowedOrigins: env.allowedOrigins,
    requireOriginHeader: env.nodeEnv === 'production',
    spaceWeatherService,
    alertAnalysisService: new AlertAnalysisService(
      new GeminiAlertExplainer(env.geminiApiKey, env.geminiModels),
      spaceWeatherService,
    ),
    aiEnabled: env.geminiApiKey.length > 0,
    spaceWeatherMode: env.spaceWeatherMode,
  });

  mountStaticClient(app, clientDir);
  return app;
}
