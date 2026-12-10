/**
 * Plain-language alert analysis result card showing verdict, 4 everyday system impacts, and safety box.
 * Uses semantic headings, text + badge status pairs, and focusable result heading.
 * @see ACCESSIBILITY.md
 */
import { Check, Copy } from 'lucide-react';
import { useEffect, useState, type ReactElement, type RefObject } from 'react';
import type { ImpactLevel } from '../../../shared/constants/space-weather.js';
import type { AlertAnalysisResponse } from '../../../shared/schemas/alert-analysis.js';
import type { AlertAnalysisState } from '../../hooks/useAlertAnalysis.js';
import type { UiCopy } from '../../config/labels.js';
import { useLanguage } from '../../hooks/useLanguage.js';

interface AlertResultPanelProps {
  readonly result: AlertAnalysisResponse;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}

function impactBadgeClass(level: ImpactLevel): string {
  if (level === 'elevated') return 'badge-bad';
  if (level === 'caution' || level === 'watch') return 'badge-warn';
  return 'badge-ok';
}

function ResultHeader({
  result,
  copy,
  headingRef,
}: {
  readonly result: AlertAnalysisResponse;
  readonly copy: UiCopy;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}): ReactElement {
  const [copied, setCopied] = useState(false);
  const sourceLabel =
    result.provenance.explanationSource === 'gemini'
      ? `Gemini (${result.provenance.modelUsed ?? 'model'})`
      : 'Deterministic Rules';

  const handleCopy = async () => {
    const text = `${result.headline}\n${result.plainSummary}\n(${result.provenance.disclaimer})`;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    window.setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  return (
    <div className="panel-header">
      <div>
        <div className="chip-row chip-row-spaced">
          <span className="badge badge-neutral">{copy.simplifiedBadge}</span>
          <span className="badge badge-neutral">{sourceLabel}</span>
          {result.provenance.cached && <span className="badge badge-ok">Cached</span>}
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="panel-title">
          {result.headline}
        </h3>
      </div>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={() => {
          void handleCopy();
        }}
      >
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        <span>{copied ? copy.copiedLabel : copy.copySummary}</span>
      </button>
    </div>
  );
}

function ResultDetails({
  result,
  copy,
}: {
  readonly result: AlertAnalysisResponse;
  readonly copy: UiCopy;
}): ReactElement {
  return (
    <>
      <div className="impacts-grid">
        {result.systemImpacts.map((impact) => (
          <section key={impact.system} className="impact-box">
            <div className="scale-card-top">
              <strong>{copy.systemLabels[impact.system]}</strong>
              <span className={`badge ${impactBadgeClass(impact.level)}`}>
                {copy.impactLabels[impact.level]}
              </span>
            </div>
            <p className="field-hint">{impact.summary}</p>
            <small className="field-hint">{impact.confidenceNote}</small>
          </section>
        ))}
      </div>
      <div className="safety-box">
        <h4>{copy.safetyHeading}</h4>
        <ul>
          {result.whatThisDoesNotMean.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <div className="impacts-grid">
        <section className="impact-box">
          <h4>{copy.factsHeading}</h4>
          <ul>
            {result.observedFacts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        </section>
        <section className="impact-box">
          <h4>{copy.forecastHeading}</h4>
          <p>{result.forecastContext}</p>
          <h4>{copy.actionsHeading}</h4>
          <ul>
            {result.recommendedActions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}

/** Render the structured, non-alarmist analysis response with source provenance. */
function AlertResultPanel({ result, headingRef }: AlertResultPanelProps): ReactElement {
  const { copy } = useLanguage();

  useEffect(() => {
    headingRef.current?.focus();
  }, [result, headingRef]);
  return (
    <article className="result-card" aria-live="polite">
      <ResultHeader result={result} copy={copy} headingRef={headingRef} />
      <p>{result.plainSummary}</p>
      <div className="chip-row">
        <span className="badge badge-warn">Scale: {result.severityCode}</span>
        <span className="badge badge-neutral">Est. Kp {result.kpEstimate.toFixed(1)}</span>
        <span className="badge badge-neutral">
          Aurora boundary ~{result.auroraLatitudeDeg.toFixed(1)}°
        </span>
      </div>
      <ResultDetails result={result} copy={copy} />
      <p className="field-hint">{result.provenance.disclaimer}</p>
    </article>
  );
}

/** Render idle, loading, error, or completed analysis state in the right workspace column. */
export function AnalysisOutputPane({
  state,
  analyseLabel,
  analysingLabel,
  headingRef,
}: {
  readonly state: AlertAnalysisState;
  readonly analyseLabel: string;
  readonly analysingLabel: string;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
}): ReactElement {
  if (state.status === 'idle') {
    return (
      <div className="impact-box">
        <h3>Ready to translate</h3>
        <p className="field-hint">
          Select any live NOAA bulletin or example and click <strong>{analyseLabel}</strong> to see
          plain-language technology impacts.
        </p>
      </div>
    );
  }
  if (state.status === 'loading') {
    return (
      <div className="impact-box" role="status">
        <p>{analysingLabel}</p>
      </div>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="error-banner" role="alert">
        {state.message}
      </div>
    );
  }
  return <AlertResultPanel result={state.result} headingRef={headingRef} />;
}
