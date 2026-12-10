/**
 * Editorial landing page featuring Solar Observatory hero artwork, live status card, and 3-step guide.
 * Headline renders immediately in HTML/CSS as LCP without blocking on heavy JavaScript.
 * @see PROBLEM_ALIGNMENT.md
 */
import { ArrowRight, Sparkles } from 'lucide-react';
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';
import type { AppRoute } from '../../hooks/useRoute.js';
import type { SpaceWeatherState } from '../../hooks/useSpaceWeather.js';

interface LandingPageProps {
  readonly onNavigate: (route: AppRoute, exampleId?: string) => void;
  readonly weatherState: SpaceWeatherState;
}

function gScaleBadgeClass(gScale: number): string {
  if (gScale >= 3) return 'badge-bad';
  if (gScale >= 1) return 'badge-warn';
  return 'badge-ok';
}

function TelemetryPreview({
  weatherState,
}: {
  readonly weatherState: SpaceWeatherState;
}): ReactElement {
  const { copy } = useLanguage();
  if (weatherState.status !== 'ready') {
    const label = weatherState.status === 'loading' ? 'Syncing…' : 'Offline baseline';
    return (
      <aside className="telemetry-card" aria-label="Live telemetry summary">
        <div className="telemetry-header">
          <span>NOAA SWPC</span>
          <span className="badge badge-neutral">{label}</span>
        </div>
        <p className="field-hint">Fetching solar wind, Kp index, and R/S/G scales.</p>
      </aside>
    );
  }
  const snap = weatherState.snapshot;
  const gScale = snap.currentScales.g.scale;

  return (
    <aside className="telemetry-card" aria-label="Live NOAA telemetry summary">
      <div className="telemetry-header">
        <span className="badge badge-neutral">{copy.observedBadge}</span>
        <span className={`badge ${gScaleBadgeClass(gScale)}`}>G{String(gScale)} Geomagnetic</span>
      </div>
      <div className="telemetry-grid">
        <div className="telemetry-stat">
          <span className="telemetry-stat-label">Planetary Kp</span>
          <span className="telemetry-stat-value">{snap.latestKp.toFixed(1)}</span>
        </div>
        <div className="telemetry-stat">
          <span className="telemetry-stat-label">Solar Wind</span>
          <span className="telemetry-stat-value">{Math.round(snap.solarWindSpeedKms)} km/s</span>
        </div>
        <div className="telemetry-stat">
          <span className="telemetry-stat-label">X-Ray Flare</span>
          <span className="telemetry-stat-value">{snap.latestFlareClass}</span>
        </div>
        <div className="telemetry-stat">
          <span className="telemetry-stat-label">IMF Bz</span>
          <span className="telemetry-stat-value">{snap.bzGsmNt.toFixed(1)} nT</span>
        </div>
      </div>
    </aside>
  );
}

function HowSection(): ReactElement {
  const { copy } = useLanguage();
  return (
    <section className="how-section" aria-labelledby="how-title">
      <div className="site-width">
        <div className="section-head">
          <h2 id="how-title">{copy.howTitle}</h2>
          <p className="section-lead">{copy.howLead}</p>
        </div>
        <div className="steps-grid">
          {copy.steps.map((step) => (
            <article key={step.num} className="step-card">
              <span className="step-num">{step.num}</span>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Render the editorial landing page with immediate hero CTA and 3-step explainer. */
export function LandingPage({ onNavigate, weatherState }: LandingPageProps): ReactElement {
  const { copy } = useLanguage();
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="site-width hero-inner">
          <div>
            <p className="hero-eyebrow">
              <Sparkles size={15} aria-hidden="true" />
              <span>{copy.heroEyebrow}</span>
            </p>
            <h1 id="hero-title" className="hero-title">
              {copy.heroTitleLine1}
              <br />
              {copy.heroTitleLine2}
            </h1>
            <p className="hero-summary">{copy.heroSummary}</p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  onNavigate('observatory');
                }}
              >
                <span>{copy.heroPrimaryCta}</span>
                <ArrowRight size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  onNavigate('observatory', 'g2-watch');
                }}
              >
                {copy.heroSecondaryCta}
              </button>
            </div>
          </div>
          <TelemetryPreview weatherState={weatherState} />
        </div>
      </section>
      <HowSection />
    </main>
  );
}
