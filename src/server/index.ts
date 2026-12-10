/**
 * Server process entrypoint starting the Node HTTP listener on the configured port.
 * @see CODE_QUALITY.md
 */
import { serve } from '@hono/node-server';
import { buildServerApp } from './bootstrap.js';
import { loadServerEnv } from './config/env.js';
import { logger } from './lib/logger.js';

const env = loadServerEnv();
const app = buildServerApp(env);

serve({ fetch: app.fetch, port: env.port }, (info) => {
  logger.info('HelioSentinel server listening', {
    port: info.port,
    mode: env.spaceWeatherMode,
    aiEnabled: env.geminiApiKey.length > 0,
  });
});
