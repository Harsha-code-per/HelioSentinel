/**
 * Caching and fallback Decorator around SpaceWeatherProvider.
 * Serves cached snapshots within TTL and falls back cleanly when live feeds fail.
 * @see EFFICIENCY.md
 */
import type { SpaceWeatherSnapshot } from '../../../../shared/schemas/space-weather.js';
import { SERVER_LIMITS } from '../../../config/limits.js';
import { LruTtlCache } from '../../../lib/cache.js';
import { logger } from '../../../lib/logger.js';
import type { SpaceWeatherProvider } from '../../../types/ports.js';

const SNAPSHOT_CACHE_KEY = 'latest-snapshot';

export class ResilientSpaceWeatherProvider implements SpaceWeatherProvider {
  readonly name = 'resilient-space-weather';
  private readonly primary: SpaceWeatherProvider;
  private readonly fallback: SpaceWeatherProvider;
  private readonly cache: LruTtlCache<SpaceWeatherSnapshot>;

  /** Wrap primary provider with bounded TTL caching and a deterministic fallback provider. */
  constructor(
    primary: SpaceWeatherProvider,
    fallback: SpaceWeatherProvider,
    cache: LruTtlCache<SpaceWeatherSnapshot> = new LruTtlCache<SpaceWeatherSnapshot>(
      SERVER_LIMITS.SPACE_WEATHER_CACHE_MAX_ENTRIES,
      SERVER_LIMITS.SPACE_WEATHER_CACHE_TTL_MS,
    ),
  ) {
    this.primary = primary;
    this.fallback = fallback;
    this.cache = cache;
  }

  /** Return cached snapshot if fresh, otherwise query primary with fallback resilience. */
  async getSnapshot(): Promise<SpaceWeatherSnapshot> {
    const cached = this.cache.get(SNAPSHOT_CACHE_KEY);
    if (cached) {
      return { ...cached, dataMode: 'cached' };
    }
    try {
      const live = await this.primary.getSnapshot();
      this.cache.set(SNAPSHOT_CACHE_KEY, live);
      return live;
    } catch (error) {
      logger.warn('Primary space-weather provider failed; serving fallback snapshot', {
        primary: this.primary.name,
        reason: error instanceof Error ? error.message : 'unknown_error',
      });
      return this.fallback.getSnapshot();
    }
  }
}
