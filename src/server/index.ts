/**
 * Server process entrypoint starting the Node HTTP listener with graceful shutdown hooks.
 * @see CODE_QUALITY.md
 */
import { serve } from '@hono/node-server';
import { buildServerApp } from './bootstrap.js';
import { loadServerEnv } from './config/env.js';
import { logger } from './lib/logger.js';

const env = loadServerEnv();
const app = buildServerApp(env);

const server = serve({ fetch: app.fetch, port: env.port }, (info) => {
  logger.info('HelioSentinel server listening', {
    port: info.port,
    mode: env.spaceWeatherMode,
    aiEnabled: env.geminiApiKey.length > 0,
  });
});

function shutdown(signal: string): void {
  logger.info('Received shutdown signal; closing HTTP server', { signal });
  server.close(() => {
    process.exit(0);
  });
}

process.on('SIGINT', () => {
  shutdown('SIGINT');
});
process.on('SIGTERM', () => {
  shutdown('SIGTERM');
});
