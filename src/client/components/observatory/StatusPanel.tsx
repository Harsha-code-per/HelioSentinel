/**
 * Status display showing NOAA R/S/G severity meters, live telemetry, and 3-day official forecasts.
 * Clearly separates observed measurements from official forecast probabilities.
 * @see ACCESSIBILITY.md
 */
import { RefreshCw } from 'lucide-react';
import type { ReactElement } from 'react';
import { NOAA_SCALE_DEFINITIONS } from '../../../shared/constants/noaa-scales.js';
import type { SpaceWeatherSnapshot } from '../../../shared/schemas/space-weather.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatUtcAndLocal } from '../../lib/format.js';

interface StatusPanelProps {
  readonly snapshot: SpaceWeatherSnapshot;
  readonly preferenceMatches: readonly string[];
  readonly onRefresh: () => void;
}

function toneForScale(scale: number): 'badge-ok' | 'badge-warn' | 'badge-bad' {
  if (scale >= 3) return 'badge-bad';
  if (scale >= 1) return 'badge-warn';
  return 'badge-ok';
}

function ScaleCard({
  kind,
  scale,
}: {
  readonly kind: 'R' | 'S' | 'G';
  readonly scale: number;
}): ReactElement {
  const { language } = useLanguage();
  const def = NOAA_SCALE_DEFINITIONS[kind];
  const levelInfo = def.levels[scale] ?? def.levels[0];
  const code = levelInfo?.code ?? `${kind}0`;
  const label = levelInfo?.label[language] ?? 'None';
  const meaning = levelInfo?.meaning[language] ?? '';

  return (
    <article className="scale-card">
      <div className="scale-card-top">
        <strong>{def.name[language]}</strong>
        <span className={`badge ${toneForScale(scale)}`}>
          {code} · {label}
        </span>
      </div>
      <meter
        className="scale-meter"
        min={0}
        max={5}
        low={1}
        high={3}
        optimum={0}
        value={scale}
        aria-label={`${def.name[language]} ${code} ${label}`}
      />
      <p className="field-hint">{meaning}</p>
    </article>
  );
}

function TelemetryMetricsStrip({
  snapshot,
  observedBadge,
}: {
  readonly snapshot: SpaceWeatherSnapshot;
  readonly observedBadge: string;
}): ReactElement {
  return (
    <div className="metrics-strip">
      <div className="metric-box">
        <span className="metric-label">Planetary Kp ({observedBadge})</span>
        <span className="metric-val">{snapshot.latestKp.toFixed(2)} / 9</span>
      </div>
      <div className="metric-box">
        <span className="metric-label">Solar Wind Speed</span>
        <span className="metric-val">{Math.round(snapshot.solarWindSpeedKms)} km/s</span>
      </div>
      <div className="metric-box">
        <span className="metric-label">IMF Bz / Bt</span>
        <span className="metric-val">
          {snapshot.bzGsmNt.toFixed(1)} / {snapshot.btNt.toFixed(1)} nT
        </span>
      </div>
      <div className="metric-box">
        <span className="metric-label">GOES X-Ray Flare</span>
        <span className="metric-val">
          {snapshot.latestFlareClass} (peak {snapshot.latestFlareMaxClass})
        </span>
      </div>
    </div>
  );
}

/** Render observed NOAA scales, live solar wind metrics, and 3-day forecast badges. */
export function StatusPanel({
  snapshot,
  preferenceMatches,
  onRefresh,
}: StatusPanelProps): ReactElement {
  const { copy } = useLanguage();
  const formattedTime = formatUtcAndLocal(snapshot.observedAtUtc);

  return (
    <section className="panel" aria-labelledby="status-heading">
      <div className="panel-header">
        <div>
          <h1 id="status-heading" className="panel-title">
            {copy.statusHeading}
          </h1>
          <p className="field-hint">
            <span className="badge badge-neutral">{copy.observedBadge}</span>{' '}
            <span className="mono">{formattedTime.utc}</span> ({formattedTime.local}) ·{' '}
            <span>Mode: {snapshot.dataMode}</span>
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={onRefresh}>
          <RefreshCw size={16} aria-hidden="true" />
          <span>Refresh feed</span>
        </button>
      </div>
      {preferenceMatches.length > 0 && (
        <div className="error-banner" role="status">
          <strong>Notification Threshold Matched:</strong> {preferenceMatches.join(' · ')}
        </div>
      )}
      <div className="scales-grid">
        <ScaleCard kind="R" scale={snapshot.currentScales.r.scale} />
        <ScaleCard kind="S" scale={snapshot.currentScales.s.scale} />
        <ScaleCard kind="G" scale={snapshot.currentScales.g.scale} />
      </div>
      <TelemetryMetricsStrip snapshot={snapshot} observedBadge={copy.observedBadge} />
      {snapshot.forecastDays.length > 0 && (
        <div className="forecast-strip">
          <span className="badge badge-neutral">{copy.forecastBadge}</span>{' '}
          <span className="field-hint">
            {snapshot.forecastDays
              .map(
                (d) =>
                  `${d.dateStamp}: G${String(d.g.scale)} · R minor ${String(d.r.minorProb ?? 0)}%`,
              )
              .join('  |  ')}
          </span>
        </div>
      )}
    </section>
  );
}
