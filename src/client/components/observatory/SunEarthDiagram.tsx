/**
 * Interactive 4-stage Sun-to-Earth magnetosphere SVG diagram with keyboard arrow-key tab navigation.
 * Visualizes how solar flares and CMEs interact with Earth's magnetic shield and technology.
 * @see PROBLEM_ALIGNMENT.md
 */
import { useRef, useState, type KeyboardEvent, type ReactElement } from 'react';
import { SUN_EARTH_STAGES, type SunEarthStage } from '../../../shared/constants/learning.js';
import type { Language } from '../../../shared/constants/space-weather.js';
import { useLanguage } from '../../hooks/useLanguage.js';

interface SunEarthDiagramProps {
  readonly currentKp: number | null;
  readonly solarWindKms: number | null;
}

function buildDiagramStyle(activeIndex: number, currentKp: number) {
  const shieldCompression = Math.min(26, Math.round(currentKp * 2.5));
  return {
    sunRadius: activeIndex === 0 ? 44 : 38,
    windColor: activeIndex === 1 ? '#fbbf24' : '#64748b',
    windWidth: activeIndex === 1 ? 3 : 1.5,
    shieldColor: activeIndex === 2 ? '#34d399' : '#60a5fa',
    shieldWidth: activeIndex === 2 ? 3.5 : 2,
    auroraWidth: activeIndex === 3 ? 2.5 : 1.5,
    satColor: activeIndex === 3 ? '#f59e0b' : '#94a3b8',
    shieldX: String(410 + shieldCompression),
    bowX: String(350 + shieldCompression),
  };
}

function SunEarthSvg({
  activeIndex,
  currentKp,
  stage,
  language,
}: {
  readonly activeIndex: number;
  readonly currentKp: number | null;
  readonly stage: SunEarthStage | undefined;
  readonly language: Language;
}): ReactElement {
  const s = buildDiagramStyle(activeIndex, currentKp ?? 0);
  const label = `${String(stage?.step ?? 1)}: ${stage?.title[language] ?? ''}`;

  return (
    <svg viewBox="0 0 640 190" role="img" aria-label={label}>
      <rect x="0" y="0" width="640" height="190" rx="12" fill="#080b12" />
      <circle cx="70" cy="95" r={s.sunRadius} fill="#f59e0b" />
      <path
        d="M 125 65 Q 240 50 365 72 M 125 95 Q 245 95 365 95 M 125 125 Q 240 140 365 118"
        fill="none"
        stroke={s.windColor}
        strokeWidth={s.windWidth}
        strokeDasharray="6 5"
      />
      <path
        d={`M ${s.shieldX} 35 Q ${s.bowX} 95 ${s.shieldX} 155`}
        fill="none"
        stroke={s.shieldColor}
        strokeWidth={s.shieldWidth}
      />
      <circle cx="450" cy="95" r="22" fill="#2563eb" />
      <ellipse
        cx="450"
        cy="76"
        rx="14"
        ry="4"
        fill="none"
        stroke="#34d399"
        strokeWidth={s.auroraWidth}
      />
      <circle cx="545" cy="62" r="9" fill={s.satColor} />
      <text x="562" y="66" fill="#f4f1ea" fontSize="11">
        GPS / LEO
      </text>
      <text x="530" y="132" fill="#b8c3d6" fontSize="11">
        HF Radio &amp; Grid
      </text>
    </svg>
  );
}

function StageTabList({
  activeIndex,
  language,
  onSelect,
}: {
  readonly activeIndex: number;
  readonly language: Language;
  readonly onSelect: (index: number) => void;
}): ReactElement {
  const { copy } = useLanguage();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const handleTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const keyMap: Record<string, number> = {
      ArrowRight: (index + 1) % SUN_EARTH_STAGES.length,
      ArrowLeft: (index - 1 + SUN_EARTH_STAGES.length) % SUN_EARTH_STAGES.length,
      Home: 0,
      End: SUN_EARTH_STAGES.length - 1,
    };
    const nextIndex = keyMap[event.key];
    if (nextIndex !== undefined) {
      event.preventDefault();
      onSelect(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <div className="stage-tabs" role="tablist" aria-label={copy.learningHeading}>
      {SUN_EARTH_STAGES.map((item, idx) => (
        <button
          key={item.id}
          ref={(el) => {
            tabRefs.current[idx] = el;
          }}
          id={`stage-tab-${item.id}`}
          type="button"
          role="tab"
          className="stage-tab"
          aria-selected={activeIndex === idx}
          aria-controls={`stage-panel-${item.id}`}
          tabIndex={activeIndex === idx ? 0 : -1}
          onClick={() => {
            onSelect(idx);
          }}
          onKeyDown={(event) => {
            handleTabKey(event, idx);
          }}
        >
          {String(item.step)}. {item.title[language]}
        </button>
      ))}
    </div>
  );
}

/** Render an interactive bilingual Sun-to-Earth learning diagram linked to live Kp and solar wind. */
export function SunEarthDiagram({ currentKp, solarWindKms }: SunEarthDiagramProps): ReactElement {
  const { language, copy } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const stage = SUN_EARTH_STAGES[activeIndex] ?? SUN_EARTH_STAGES[0];
  const windLabel =
    solarWindKms === null ? copy.unavailableLabel : `${String(Math.round(solarWindKms))} km/s`;
  const kpLabel = currentKp === null ? copy.unavailableLabel : currentKp.toFixed(1);

  return (
    <div>
      <h2 id="learning-heading" className="panel-title">
        {copy.learningHeading}
      </h2>
      <p className="field-hint">
        {copy.metricWind}: <strong className="mono">{windLabel}</strong> · {copy.metricKp}:{' '}
        <strong className="mono">{kpLabel}</strong>
      </p>
      <StageTabList activeIndex={activeIndex} language={language} onSelect={setActiveIndex} />
      <SunEarthSvg
        activeIndex={activeIndex}
        currentKp={currentKp}
        stage={stage}
        language={language}
      />
      {stage && (
        <div
          id={`stage-panel-${stage.id}`}
          role="tabpanel"
          aria-labelledby={`stage-tab-${stage.id}`}
          className="impact-box"
        >
          <div className="scale-card-top">
            <strong>{stage.subtitle[language]}</strong>
            <span className="badge badge-neutral">{stage.typicalDelay[language]}</span>
          </div>
          <p>{stage.explanation[language]}</p>
        </div>
      )}
    </div>
  );
}
