/**
 * Learning Lab combining the interactive Sun-Earth diagram, searchable glossary, and classroom quiz.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useId, useState, type ReactElement } from 'react';
import { SPACE_WEATHER_GLOSSARY } from '../../../shared/constants/learning.js';
import { CLASSROOM_QUIZ, type ClassroomQuizItem } from '../../../shared/constants/quiz.js';
import type { Language } from '../../../shared/constants/space-weather.js';
import type { UiCopy } from '../../config/labels.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { SunEarthDiagram } from './SunEarthDiagram.js';

interface LearningLabSectionProps {
  readonly currentKp: number | null;
  readonly solarWindKms: number | null;
}

function QuizQuestionCard({
  item,
  language,
  copy,
  chosen,
  onAnswer,
}: {
  readonly item: ClassroomQuizItem;
  readonly language: Language;
  readonly copy: UiCopy;
  readonly chosen: number | undefined;
  readonly onAnswer: (idx: number) => void;
}): ReactElement {
  const isCorrect = chosen === item.correctIndex;
  return (
    <article className="impact-box">
      <strong>{item.question[language]}</strong>
      <div className="form-stack">
        {item.options[language].map((optionText, optionIdx) => (
          <button
            key={optionText}
            type="button"
            className="quiz-option"
            aria-pressed={chosen === optionIdx}
            onClick={() => {
              onAnswer(optionIdx);
            }}
          >
            <span>{optionText}</span>
          </button>
        ))}
      </div>
      {chosen !== undefined && (
        <p className="field-hint">
          <span className={`badge ${isCorrect ? 'badge-ok' : 'badge-warn'}`}>
            {isCorrect ? copy.quizCorrect : copy.quizReview}
          </span>{' '}
          {item.explanation[language]}
        </p>
      )}
    </article>
  );
}

function ClassroomQuiz(): ReactElement {
  const { language, copy } = useLanguage();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const score = CLASSROOM_QUIZ.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <div className="form-stack">
      <div className="scale-card-top">
        <h3>{copy.quizHeading}</h3>
        <span className="badge badge-neutral">
          {String(score)} / {String(CLASSROOM_QUIZ.length)}
        </span>
      </div>
      {CLASSROOM_QUIZ.map((item) => (
        <QuizQuestionCard
          key={item.id}
          item={item}
          language={language}
          copy={copy}
          chosen={answers[item.id]}
          onAnswer={(optionIdx) => {
            setAnswers((prev) => ({ ...prev, [item.id]: optionIdx }));
          }}
        />
      ))}
    </div>
  );
}

/** Render the interactive learning diagram, searchable glossary, and classroom quiz. */
export function LearningLabSection({
  currentKp,
  solarWindKms,
}: LearningLabSectionProps): ReactElement {
  const { language, copy } = useLanguage();
  const [query, setQuery] = useState('');
  const searchId = useId();
  const trimmed = query.trim().toLowerCase();
  const filteredTerms = SPACE_WEATHER_GLOSSARY.filter(
    (entry) =>
      !trimmed ||
      entry.title[language].toLowerCase().includes(trimmed) ||
      entry.definition[language].toLowerCase().includes(trimmed),
  );

  return (
    <section className="panel" aria-labelledby="learning-heading">
      <div className="learning-grid">
        <div className="form-stack">
          <SunEarthDiagram currentKp={currentKp} solarWindKms={solarWindKms} />
          <h3>{copy.glossaryHeading}</h3>
          <div>
            <label className="field-label" htmlFor={searchId}>
              {copy.glossarySearchLabel}
            </label>
            <input
              id={searchId}
              type="search"
              className="text-input"
              value={query}
              placeholder={copy.glossaryPlaceholder}
              onChange={(event) => {
                setQuery(event.target.value);
              }}
            />
          </div>
          {filteredTerms.length === 0 ? (
            <p className="field-hint">{copy.glossaryEmpty}</p>
          ) : (
            <div className="glossary-grid">
              {filteredTerms.map((entry) => (
                <article key={entry.term} className="impact-box">
                  <strong>{entry.title[language]}</strong>
                  <p className="field-hint">{entry.definition[language]}</p>
                </article>
              ))}
            </div>
          )}
        </div>
        <ClassroomQuiz />
      </div>
    </section>
  );
}
