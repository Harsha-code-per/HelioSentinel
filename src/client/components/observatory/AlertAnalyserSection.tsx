/**
 * Interactive Alert Analyser pairing live NOAA bulletin selection with audience-context analysis.
 * Automatically refreshes any displayed result when the user switches EN/HI language.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useEffect, useRef, useState, type ReactElement, type SyntheticEvent } from 'react';
import type { AudienceContext } from '../../../shared/constants/space-weather.js';
import type {
  SpaceWeatherAlertItem,
  SpaceWeatherSnapshot,
} from '../../../shared/schemas/space-weather.js';
import { EXAMPLE_BULLETINS } from '../../config/examples.js';
import { useAlertAnalysis } from '../../hooks/useAlertAnalysis.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { formatUtcAndLocal } from '../../lib/format.js';
import { AnalysisOutputPane } from './AlertResultPanel.js';
import { BulletinForm } from './BulletinForm.js';

interface AlertAnalyserSectionProps {
  readonly snapshot: SpaceWeatherSnapshot;
  readonly initialExampleId: string | null;
}

function resolveInitialText(
  initialExampleId: string | null,
  alerts: readonly SpaceWeatherAlertItem[],
): string {
  const matched = EXAMPLE_BULLETINS.find((ex) => ex.id === initialExampleId);
  return matched?.text ?? alerts[0]?.rawMessage ?? EXAMPLE_BULLETINS[0]?.text ?? '';
}

function FeedSelector({
  alerts,
  selectedId,
  onSelect,
}: {
  readonly alerts: readonly SpaceWeatherAlertItem[];
  readonly selectedId: string;
  readonly onSelect: (item: SpaceWeatherAlertItem) => void;
}): ReactElement {
  const { copy } = useLanguage();
  return (
    <>
      <h3>{copy.feedHeading}</h3>
      <ul className="feed-list">
        {alerts.slice(0, 4).map((item) => {
          const time = formatUtcAndLocal(item.issuedAtUtc);
          return (
            <li key={item.id}>
              <button
                type="button"
                className="feed-btn"
                aria-pressed={selectedId === item.id}
                onClick={() => {
                  onSelect(item);
                }}
              >
                <div className="feed-meta">
                  <span>{item.severityScale}</span>
                  <span className="mono">{time.utc}</span>
                </div>
                <strong>{item.title}</strong>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function useBulletinFormState(
  initialExampleId: string | null,
  alerts: readonly SpaceWeatherAlertItem[],
) {
  const [alertText, setAlertText] = useState(() => resolveInitialText(initialExampleId, alerts));
  const [selectedAlertId, setSelectedAlertId] = useState(alerts[0]?.id ?? '');
  const [audience, setAudience] = useState<AudienceContext>('student');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    const matched = EXAMPLE_BULLETINS.find((ex) => ex.id === initialExampleId);
    if (matched) {
      setAlertText(matched.text);
      setSelectedAlertId('');
    }
  }, [initialExampleId]);

  return {
    alertText,
    setAlertText,
    selectedAlertId,
    setSelectedAlertId,
    audience,
    setAudience,
    validationError,
    setValidationError,
  };
}

function LeftAnalyserColumn({
  snapshot,
  isLoading,
  form,
  onSubmit,
}: {
  readonly snapshot: SpaceWeatherSnapshot;
  readonly isLoading: boolean;
  readonly form: ReturnType<typeof useBulletinFormState>;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
}): ReactElement {
  return (
    <div>
      <FeedSelector
        alerts={snapshot.alerts}
        selectedId={form.selectedAlertId}
        onSelect={(item) => {
          form.setSelectedAlertId(item.id);
          form.setAlertText(item.rawMessage);
          form.setValidationError(null);
        }}
      />
      <BulletinForm
        alertText={form.alertText}
        audience={form.audience}
        isLoading={isLoading}
        validationError={form.validationError}
        onTextChange={(next) => {
          form.setAlertText(next);
          form.setSelectedAlertId('');
        }}
        onExampleSelect={(text) => {
          form.setAlertText(text);
          form.setSelectedAlertId('');
          form.setValidationError(null);
        }}
        onAudienceChange={form.setAudience}
        onSubmit={onSubmit}
      />
    </div>
  );
}

/** Render live bulletin feed selector, audience input form, and plain-language result panel. */
export function AlertAnalyserSection({
  snapshot,
  initialExampleId,
}: AlertAnalyserSectionProps): ReactElement {
  const { language, copy } = useLanguage();
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const { state, analyse, reset } = useAlertAnalysis();
  const form = useBulletinFormState(initialExampleId, snapshot.alerts);

  useEffect(() => {
    if (state.status === 'done' && state.lastRequest.language !== language) {
      void analyse({ ...state.lastRequest, language });
    }
  }, [language, state, analyse]);

  const handleSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = form.alertText.trim();
    if (trimmed.length < 10) {
      form.setValidationError(copy.validationMinLength);
      return;
    }
    form.setValidationError(null);
    await analyse({
      alertText: trimmed,
      alertId: form.selectedAlertId || undefined,
      audience: form.audience,
      language,
    });
  };

  return (
    <section className="panel" aria-labelledby="analyser-heading">
      <div className="panel-header">
        <h2 id="analyser-heading" className="panel-title">
          {copy.analyserHeading}
        </h2>
      </div>
      <div className="workspace-grid">
        <LeftAnalyserColumn
          snapshot={snapshot}
          isLoading={state.status === 'loading'}
          form={form}
          onSubmit={(event) => {
            void handleSubmit(event);
          }}
        />
        <div aria-busy={state.status === 'loading'}>
          <AnalysisOutputPane state={state} headingRef={resultHeadingRef} onReset={reset} />
        </div>
      </div>
    </section>
  );
}
