/**
 * Validated runtime environment configuration parsed once at startup.
 * Fails fast if any variable violates its schema.
 * @see SECURITY.md
 */
import { z } from 'zod';

z.config({ jitless: true });

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  ALLOWED_ORIGINS: z.string().default(''),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODELS: z.string().default('gemini-3.5-flash-lite,gemini-3.1-flash-lite,gemini-3.5-flash'),
  SPACE_WEATHER_MODE: z.enum(['live', 'fixture']).default('live'),
});

export interface ServerEnv {
  readonly port: number;
  readonly nodeEnv: 'development' | 'production' | 'test';
  readonly allowedOrigins: readonly string[];
  readonly geminiApiKey: string;
  readonly geminiModels: readonly string[];
  readonly spaceWeatherMode: 'live' | 'fixture';
}

/** Parse and validate process environment variables into an immutable config object. */
export function loadServerEnv(raw: NodeJS.ProcessEnv = process.env): ServerEnv {
  const parsed = EnvSchema.parse(raw);
  const allowedOrigins = parsed.ALLOWED_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  const geminiModels = parsed.GEMINI_MODELS.split(',')
    .map((model) => model.trim())
    .filter((model) => model.length > 0);
  return {
    port: parsed.PORT,
    nodeEnv: parsed.NODE_ENV,
    allowedOrigins,
    geminiApiKey: parsed.GEMINI_API_KEY,
    geminiModels: geminiModels.length > 0 ? geminiModels : ['gemini-3.5-flash-lite'],
    spaceWeatherMode: parsed.SPACE_WEATHER_MODE,
  };
}
