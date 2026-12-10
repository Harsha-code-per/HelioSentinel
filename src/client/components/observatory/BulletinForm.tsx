/**
 * Bulletin submission form with linked error summary, quick example chips, and audience selector.
 * @see ACCESSIBILITY.md
 */
import { useId, type ReactElement, type SyntheticEvent } from 'react';
import {
  AUDIENCE_CONTEXTS,
  type AudienceContext,
} from '../../../shared/constants/space-weather.js';
import type { UiCopy } from '../../config/labels.js';
import { EXAMPLE_BULLETINS } from '../../config/examples.js';
import { useLanguage } from '../../hooks/useLanguage.js';

interface BulletinFormProps {
  readonly alertText: string;
  readonly audience: AudienceContext;
  readonly isLoading: boolean;
  readonly validationError: string | null;
  readonly onTextChange: (next: string) => void;
  readonly onExampleSelect: (text: string) => void;
  readonly onAudienceChange: (next: AudienceContext) => void;
  readonly onSubmit: (event: SyntheticEvent<HTMLFormElement>) => void;
}

function AudienceFieldset({
  audience,
  copy,
  onChange,
}: {
  readonly audience: AudienceContext;
  readonly copy: UiCopy;
  readonly onChange: (next: AudienceContext) => void;
}): ReactElement {
  return (
    <fieldset className="radio-fieldset">
      <legend>{copy.audienceLegend}</legend>
      <div className="radio-grid">
        {AUDIENCE_CONTEXTS.map((option) => (
          <label key={option} className="radio-pill">
            <input
              type="radio"
              name="audience-context"
              value={option}
              checked={audience === option}
              onChange={() => {
                onChange(option);
              }}
            />
            <span>{copy.audienceLabels[option]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Render accessible bulletin form with noValidate, aria-invalid, and audience choice fieldset. */
export function BulletinForm(props: BulletinFormProps): ReactElement {
  const { language, copy } = useLanguage();
  const textareaId = useId();
  const hintId = useId();
  const errorId = useId();
  const describedBy = props.validationError ? `${hintId} ${errorId}` : hintId;

  return (
    <form className="form-stack" noValidate onSubmit={props.onSubmit}>
      {props.validationError && (
        <div id={errorId} className="error-banner" role="alert">
          <a href={`#${textareaId}`}>{props.validationError}</a>
        </div>
      )}
      <div>
        <label className="field-label" htmlFor={textareaId}>
          {copy.bulletinLabel}
        </label>
        <p id={hintId} className="field-hint">
          {copy.bulletinHint}
        </p>
        <textarea
          id={textareaId}
          className="textarea-input"
          rows={5}
          value={props.alertText}
          aria-invalid={props.validationError !== null}
          aria-describedby={describedBy}
          onChange={(event) => {
            props.onTextChange(event.target.value);
          }}
        />
      </div>
      <div className="chip-row" aria-label="Quick example bulletins">
        {EXAMPLE_BULLETINS.map((ex) => (
          <button
            key={ex.id}
            type="button"
            className="chip-btn"
            onClick={() => {
              props.onExampleSelect(ex.text);
            }}
          >
            {ex.label[language]}
          </button>
        ))}
      </div>
      <AudienceFieldset audience={props.audience} copy={copy} onChange={props.onAudienceChange} />
      <button type="submit" className="btn btn-primary" disabled={props.isLoading}>
        {props.isLoading ? copy.analysingLabel : copy.analyseButton}
      </button>
    </form>
  );
}
