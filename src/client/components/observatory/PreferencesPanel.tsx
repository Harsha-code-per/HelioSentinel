/**
 * Alert threshold notification preferences panel persisted in browser localStorage.
 * Allows students, educators, and navigators to choose when local alerts highlight.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useId, useState, type ReactElement } from 'react';
import type { NotificationPreferences } from '../../../shared/schemas/alert-analysis.js';
import { useLanguage } from '../../hooks/useLanguage.js';

interface PreferencesPanelProps {
  readonly prefs: NotificationPreferences;
  readonly onUpdate: (patch: Partial<NotificationPreferences>) => void;
  readonly currentMatches: readonly string[];
}

function ScaleThresholdSelect({
  label,
  prefix,
  values,
  selected,
  onChange,
}: {
  readonly label: string;
  readonly prefix: string;
  readonly values: readonly number[];
  readonly selected: number;
  readonly onChange: (value: number) => void;
}): ReactElement {
  const fieldId = useId();
  return (
    <div>
      <label className="field-label" htmlFor={fieldId}>
        {label}
      </label>
      <select
        id={fieldId}
        className="select-input"
        value={selected}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
      >
        {values.map((n) => (
          <option key={n} value={n}>
            {prefix}
            {String(n)}+
          </option>
        ))}
      </select>
    </div>
  );
}

function ThresholdControls({
  prefs,
  onUpdate,
}: {
  readonly prefs: NotificationPreferences;
  readonly onUpdate: (patch: Partial<NotificationPreferences>) => void;
}): ReactElement {
  return (
    <div className="metrics-strip">
      <label className="radio-pill">
        <input
          type="checkbox"
          checked={prefs.enabled}
          onChange={(event) => {
            onUpdate({ enabled: event.target.checked });
          }}
        />
        <span>Enable threshold alerts</span>
      </label>
      <ScaleThresholdSelect
        label="Min Geomagnetic (G)"
        prefix="G"
        values={[1, 2, 3, 4, 5]}
        selected={prefs.minGScale}
        onChange={(minGScale) => {
          onUpdate({ minGScale });
        }}
      />
      <ScaleThresholdSelect
        label="Min Radio Blackout (R)"
        prefix="R"
        values={[1, 2, 3, 4, 5]}
        selected={prefs.minRScale}
        onChange={(minRScale) => {
          onUpdate({ minRScale });
        }}
      />
      <ScaleThresholdSelect
        label="Min Planetary Kp"
        prefix="Kp "
        values={[3, 4, 5, 6, 7, 8]}
        selected={prefs.minKp}
        onChange={(minKp) => {
          onUpdate({ minKp });
        }}
      />
    </div>
  );
}

/** Render accessible notification threshold controls with live status preview. */
export function PreferencesPanel({
  prefs,
  onUpdate,
  currentMatches,
}: PreferencesPanelProps): ReactElement {
  const { copy } = useLanguage();
  const [testStatus, setTestStatus] = useState<string | null>(null);

  const handleTest = () => {
    const summary =
      currentMatches.length > 0
        ? `Alert active now: ${currentMatches.join(', ')}`
        : `No current threshold exceeded (watching G≥${String(prefs.minGScale)}, R≥${String(prefs.minRScale)}, Kp≥${String(prefs.minKp)}).`;
    setTestStatus(summary);
  };

  return (
    <section className="panel" aria-labelledby="prefs-heading">
      <div className="panel-header">
        <div>
          <h2 id="prefs-heading" className="panel-title">
            {copy.prefsHeading}
          </h2>
          <p className="field-hint">
            Saved locally in your browser; highlights matching live NOAA conditions immediately.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={handleTest}>
          Check current conditions
        </button>
      </div>
      <ThresholdControls prefs={prefs} onUpdate={onUpdate} />
      {testStatus && (
        <p className="field-hint" role="status">
          {testStatus}
        </p>
      )}
    </section>
  );
}
