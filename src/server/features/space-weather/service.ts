/**
 * Space-weather application service exposing snapshot retrieval and alert lookup.
 * Validates normalized payloads before returning them to HTTP routes or client consumers.
 * @see PROBLEM_ALIGNMENT.md
 */
import {
  SpaceWeatherSnapshotSchema,
  type SpaceWeatherAlertItem,
  type SpaceWeatherSnapshot,
} from '../../../shared/schemas/space-weather.js';
import type { SpaceWeatherProvider } from '../../types/ports.js';

export class SpaceWeatherService {
  private readonly provider: SpaceWeatherProvider;

  /** Inject any SpaceWeatherProvider implementation (live, cached, or fixture). */
  constructor(provider: SpaceWeatherProvider) {
    this.provider = provider;
  }

  /** Retrieve and schema-verify the latest space-weather snapshot. */
  async getSnapshot(): Promise<SpaceWeatherSnapshot> {
    const rawSnapshot = await this.provider.getSnapshot();
    return SpaceWeatherSnapshotSchema.parse(rawSnapshot);
  }

  /** Look up a specific alert bulletin from the current snapshot by ID. */
  async getAlertById(alertId: string): Promise<SpaceWeatherAlertItem | undefined> {
    const snapshot = await this.getSnapshot();
    return snapshot.alerts.find((item) => item.id === alertId);
  }
}
