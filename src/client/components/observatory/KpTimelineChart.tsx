/**
 * Native accessible SVG bar chart displaying recent 3-hourly planetary Kp index readings.
 * Includes a toggleable HTML data table for full screen-reader and keyboard parity.
 * @see ACCESSIBILITY.md
 */
import { useState, type ReactElement } from 'react';
import type { KpTimelinePoint } from '../../../shared/schemas/space-weather.js';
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
}: {
  readonly timeline: readonly KpTimelinePoint[];
}): ReactElement {
  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Time (UTC)</th>
          <th>Kp Index</th>
          <th>A-Running</th>
          <th>Stations</th>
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

function KpSvgChart({ timeline }: { readonly timeline: readonly KpTimelinePoint[] }): ReactElement {
  const bars = computeKpChartBars(timeline, CHART_WIDTH, CHART_HEIGHT);
  const stormLineY = 14 + (1 - 5 / 9) * (CHART_HEIGHT - 40);
  return (
    <svg
      viewBox={`0 0 ${String(CHART_WIDTH)} ${String(CHART_HEIGHT)}`}
      role="img"
      aria-label="Bar chart of recent 3-hourly planetary Kp index readings compared against the Kp 5 G1 storm threshold"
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
        Kp 5 (G1 Storm Threshold)
      </text>
      {bars.map((bar) => (
        <g key={bar.timeTag}>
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
            y={CHART_HEIGHT - 8}
            textAnchor="middle"
            fill="#b8c3d6"
            fontSize="10"
          >
            {bar.shortLabel}
          </text>
        </g>
      ))}
    </svg>
  );
}

/** Render 24-hour Kp timeline as a native SVG chart with an accessible table view toggle. */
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
            <span className="badge badge-neutral">{copy.observedBadge}</span> 3-hourly global
            geomagnetic Kp index (0–9). Kp 5 marks a G1 Minor storm threshold.
          </p>
        </div>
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
      </div>
      {showTable ? <KpTableView timeline={recent} /> : <KpSvgChart timeline={recent} />}
    </section>
  );
}
