/**
 * Lazy-loaded Observatory dashboard page composing live status, alert analyser, chart, and learning lab.
 * @see PROBLEM_ALIGNMENT.md
 */
import type { ReactElement } from 'react';
import { AlertAnalyserSection } from '../components/observatory/AlertAnalyserSection.js';
import { KpTimelineChart } from '../components/observatory/KpTimelineChart.js';
import { LearningLabSection } from '../components/observatory/LearningLabSection.js';
import { PreferencesPanel } from '../components/observatory/PreferencesPanel.js';
import { StatusPanel } from '../components/observatory/StatusPanel.js';
import type { SpaceWeatherState } from '../hooks/useSpaceWeather.js';
import {
  evaluatePreferenceMatches,
  useNotificationPreferences,
} from '../hooks/useNotificationPreferences.js';

interface ObservatoryPageProps {
  readonly weatherState: SpaceWeatherState;
  readonly onRefresh: () => void;
  readonly initialExampleId: string | null;
}

/** Render the interactive Observatory workspace once NOAA telemetry is loaded. */
export function ObservatoryPage({
  weatherState,
  onRefresh,
  initialExampleId,
}: ObservatoryPageProps): ReactElement {
  const { prefs, updatePrefs } = useNotificationPreferences();

  if (weatherState.status === 'loading') {
    return (
      <main id="main" tabIndex={-1} className="site-width observatory-main" aria-busy="true">
        <section className="panel">
          <h1 className="panel-title">Loading NOAA Space Weather telemetry…</h1>
        </section>
      </main>
    );
  }

  if (weatherState.status === 'error') {
    return (
      <main id="main" tabIndex={-1} className="site-width observatory-main">
        <section className="panel">
          <div className="error-banner" role="alert">
            {weatherState.message}
          </div>
          <button type="button" className="btn btn-primary" onClick={onRefresh}>
            Retry telemetry feed
          </button>
        </section>
      </main>
    );
  }

  const snapshot = weatherState.snapshot;
  const matches = evaluatePreferenceMatches(prefs, snapshot);

  return (
    <main id="main" tabIndex={-1} className="site-width observatory-main">
      <StatusPanel snapshot={snapshot} preferenceMatches={matches} onRefresh={onRefresh} />
      <AlertAnalyserSection snapshot={snapshot} initialExampleId={initialExampleId} />
      <KpTimelineChart timeline={snapshot.kpTimeline} />
      <LearningLabSection currentKp={snapshot.latestKp} solarWindKms={snapshot.solarWindSpeedKms} />
      <PreferencesPanel prefs={prefs} onUpdate={updatePrefs} currentMatches={matches} />
    </main>
  );
}
