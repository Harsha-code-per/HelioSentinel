/**
 * Editorial landing page featuring full-viewport Solar Observatory hero artwork and 3-step guide.
 * Headline renders immediately in HTML/CSS as LCP without blocking on heavy JavaScript.
 * @see PROBLEM_ALIGNMENT.md
 */
import { ArrowRight } from 'lucide-react';
import type { ReactElement } from 'react';
import { useLanguage } from '../../hooks/useLanguage.js';
import type { AppRoute } from '../../hooks/useRoute.js';

interface LandingPageProps {
  readonly onNavigate: (route: AppRoute, exampleId?: string) => void;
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

/** Render the editorial landing page with full-screen hero CTA and 3-step explainer. */
export function LandingPage({ onNavigate }: LandingPageProps): ReactElement {
  const { copy } = useLanguage();
  return (
    <main id="main" tabIndex={-1}>
      <section className="hero-section" aria-labelledby="hero-title">
        <div className="hero-backdrop" aria-hidden="true" />
        <div className="site-width hero-inner">
          <div className="hero-copy">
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
        </div>
      </section>
      <HowSection />
    </main>
  );
}
