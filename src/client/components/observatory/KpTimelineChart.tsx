/**
 * Native accessible SVG bar chart displaying recent 3-hourly planetary Kp index readings.
 * Includes a toggleable HTML data table and an explicit unavailable state when NOAA Kp data drops.
 * @see ACCESSIBILITY.md
 */
import { useState, type ReactElement } from 'react';
import type { KpTimelinePoint } from '../../../shared/schemas/space-weather.js';
import type { UiCopy } from '../../config/labels.js';
import { useLanguage } from '../../hooks/useLanguage.js';
import { computeKpChartBars } from '../../lib/format.js';

interface KpTimelineChartProps {
  readonly timeline: readonly KpTimelinePoint[];
}

const CHART_WIDTH = 680;
const CHART_HEIGHT = 200;

function barFill(tone: 'ok' | 'warn' | 'bad'): string {
  if (tone === 'bad') return '#f87171';
  if (tone === 'warn') return '#fbbf24';
  return '#34d399';
}

function KpTableView({
  timeline,
  headers,
}: {
  readonly timeline: readonly KpTimelinePoint[];
  readonly headers: UiCopy['tableHeaders'];
}): ReactElement {
  return (
    <table className="data-table">
      <thead>
        <tr>
          {headers.map((head) => (
            <th key={head}>{head}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {timeline.map((point) => (
          <tr key={point.timeTag}>
            <td className="mono">{point.timeTag}</td>
            <td className="mono">{point.kp.toFixed(2)}</td>
            <td className="mono">{point.aRunning}</td>
            <td className="mono">{point.stationCount}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function KpBar({
  bar,
}: {
  readonly bar: ReturnType<typeof computeKpChartBars>[number];
}): ReactElement {
  return (
    <g>
      <title>{`${bar.timeTag}: Kp ${bar.kp.toFixed(1)}`}</title>
      <rect
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
        rx={4}
        fill={barFill(bar.tone)}
      />
      <text
        x={bar.x + bar.width / 2}
        y={Math.max(11, bar.y - 4)}
        textAnchor="middle"
        fill="#f4f1ea"
        fontSize="10"
      >
        {bar.kp.toFixed(1)}
      </text>
      <text
        x={bar.x + bar.width / 2}
        y={CHART_HEIGHT - 8}
        textAnchor="middle"
        fill="#b8c3d6"
        fontSize="10"
      >
        {bar.shortLabel}
      </text>
    </g>
  );
}

function KpSvgChart({
  timeline,
  copy,
}: {
  readonly timeline: readonly KpTimelinePoint[];
  readonly copy: UiCopy;
}): ReactElement {
  const bars = computeKpChartBars(timeline, CHART_WIDTH, CHART_HEIGHT);
  const stormLineY = 14 + (1 - 5 / 9) * (CHART_HEIGHT - 40);
  return (
    <svg
      viewBox={`0 0 ${String(CHART_WIDTH)} ${String(CHART_HEIGHT)}`}
      role="img"
      aria-label={copy.timelineAriaLabel}
    >
      <line
        x1={24}
        y1={stormLineY}
        x2={CHART_WIDTH - 24}
        y2={stormLineY}
        stroke="#f59e0b"
        strokeDasharray="5 5"
        strokeWidth={1.5}
      />
      <text x={28} y={stormLineY - 5} fill="#fbbf24" fontSize="11">
        {copy.timelineThresholdText}
      </text>
      {bars.map((bar) => (
        <KpBar key={bar.timeTag} bar={bar} />
      ))}
    </svg>
  );
}

function renderTimelineBody(
  recent: readonly KpTimelinePoint[],
  showTable: boolean,
  copy: UiCopy,
): ReactElement {
  if (recent.length === 0) {
    return (
      <p className="error-banner" role="status">
        {copy.timelineUnavailable}
      </p>
    );
  }
  if (showTable) {
    return <KpTableView timeline={recent} headers={copy.tableHeaders} />;
  }
  return <KpSvgChart timeline={recent} copy={copy} />;
}

/** Render 24-hour Kp timeline as a native SVG chart with table toggle and empty-feed guard. */
export function KpTimelineChart({ timeline }: KpTimelineChartProps): ReactElement {
  const { copy } = useLanguage();
  const [showTable, setShowTable] = useState(false);
  const recent = timeline.slice(-12);

  return (
    <section className="panel" aria-labelledby="timeline-heading">
      <div className="panel-header">
        <div>
          <h2 id="timeline-heading" className="panel-title">
            {copy.timelineHeading}
          </h2>
          <p className="field-hint">
            <span className="badge badge-neutral">{copy.observedBadge}</span>{' '}
            {copy.timelineSubtitle}
          </p>
        </div>
        {recent.length > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={showTable}
            onClick={() => {
              setShowTable((prev) => !prev);
            }}
          >
            {showTable ? copy.showChartLabel : copy.showTableLabel}
          </button>
        )}
      </div>
      {renderTimelineBody(recent, showTable, copy)}
    </section>
  );
}
