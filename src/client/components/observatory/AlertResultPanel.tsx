/**
 * Plain-language alert analysis result card showing verdict, 4 everyday system impacts, and safety box.
 * Handles clipboard write permission failures safely and localizes all provenance labels.
 * @see ACCESSIBILITY.md
 */
import { Check, Copy } from 'lucide-react';
import { useEffect, useRef, useState, type ReactElement, type RefObject } from 'react';
import type { ImpactLevel } from '../../../shared/constants/space-weather.js';
import type { AlertAnalysisResponse } from '../../../shared/schemas/alert-analysis.js';
import type { UiCopy } from '../../config/labels.js';
import type { AlertAnalysisState } from '../../hooks/useAlertAnalysis.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { logClientWarn } from '../../lib/logger.js';

interface ResultPanelProps {
  readonly result: AlertAnalysisResponse;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
  readonly onReset: () => void;
}

function impactBadgeClass(level: ImpactLevel): string {
  if (level === 'elevated') return 'badge-bad';
  if (level === 'caution' || level === 'watch') return 'badge-warn';
  return 'badge-ok';
}

function resolveCopyLabel(copyState: 'idle' | 'copied' | 'failed', copy: UiCopy): string {
  if (copyState === 'copied') return copy.copiedLabel;
  if (copyState === 'failed') return copy.copyFailedLabel;
  return copy.copySummary;
}

function useClipboardCopy(result: AlertAnalysisResponse) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    const text = `${result.headline}\n${result.plainSummary}\n(${result.provenance.disclaimer})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopyState('copied');
    } catch (error) {
      logClientWarn('Clipboard write permission denied or unavailable', error);
      setCopyState('failed');
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setCopyState('idle');
    }, 2000);
  };

  return { copyState, handleCopy };
}

function ResultHeader({ result, headingRef, onReset }: ResultPanelProps): ReactElement {
  const { copy } = useLanguage();
  const { copyState, handleCopy } = useClipboardCopy(result);
  const sourceLabel =
    result.provenance.explanationSource === 'gemini'
      ? `Gemini (${result.provenance.modelUsed ?? 'model'})`
      : copy.sourceDeterministic;

  return (
    <div className="panel-header">
      <div>
        <div className="chip-row chip-row-spaced">
          <span className="badge badge-neutral">{copy.simplifiedBadge}</span>
          <span className="badge badge-neutral">{sourceLabel}</span>
          {result.provenance.cached && <span className="badge badge-ok">{copy.cachedLabel}</span>}
        </div>
        <h3 ref={headingRef} tabIndex={-1} className="panel-title">
          {result.headline}
        </h3>
      </div>
      <div className="chip-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            void handleCopy();
          }}
        >
          {copyState === 'copied' ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Copy size={16} aria-hidden="true" />
          )}
          <span>{resolveCopyLabel(copyState, copy)}</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={onReset}>
          {copy.clearAnalysisLabel}
        </button>
      </div>
    </div>
  );
}

function TextListBox({
  title,
  items,
}: {
  readonly title: string;
  readonly items: readonly string[];
}): ReactElement {
  return (
    <section className="impact-box">
      <h4>{title}</h4>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function AlertResultPanel({ result, headingRef, onReset }: ResultPanelProps): ReactElement {
  const { copy } = useLanguage();
  useEffect(() => {
    headingRef.current?.focus();
  }, [result, headingRef]);

  return (
    <article className="result-card" aria-live="polite">
      <ResultHeader result={result} headingRef={headingRef} onReset={onReset} />
      <p>{result.plainSummary}</p>
      <div className="chip-row">
        <span className="badge badge-warn">{`${copy.scaleBadgeLabel}: ${result.severityCode}`}</span>
        <span className="badge badge-neutral">{`${copy.kpBadgeLabel} ${result.kpEstimate.toFixed(1)}`}</span>
        <span className="badge badge-neutral">{`${copy.auroraBadgeLabel} ~${result.auroraLatitudeDeg.toFixed(1)}°`}</span>
      </div>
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
        <TextListBox title={copy.factsHeading} items={result.observedFacts} />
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
      <p className="field-hint">{result.provenance.disclaimer}</p>
    </article>
  );
}

/** Render idle, loading, error, or completed analysis state in the right workspace column. */
export function AnalysisOutputPane({
  state,
  headingRef,
  onReset,
}: {
  readonly state: AlertAnalysisState;
  readonly headingRef: RefObject<HTMLHeadingElement | null>;
  readonly onReset: () => void;
}): ReactElement {
  const { copy } = useLanguage();
  if (state.status === 'idle') {
    return (
      <div className="impact-box">
        <h3>{copy.readyTitle}</h3>
        <p className="field-hint">{copy.readyHint}</p>
      </div>
    );
  }
  if (state.status === 'loading') {
    return (
      <p className="impact-box" role="status">
        {copy.analysingLabel}
      </p>
    );
  }
  if (state.status === 'error') {
    return (
      <div className="error-banner" role="alert">
        {state.message}
      </div>
    );
  }
  return <AlertResultPanel result={state.result} headingRef={headingRef} onReset={onReset} />;
}
