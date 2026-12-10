/**
 * Pure formatting and SVG chart coordinate helpers shared by Observatory components.
 * Zero side effects so all visual geometry can be unit tested directly.
 * @see CODE_QUALITY.md
 */
import { SPACE_WEATHER_THRESHOLDS } from '../../shared/constants/space-weather.js';
import type { KpTimelinePoint } from '../../shared/schemas/space-weather.js';

/** Format an ISO UTC timestamp concisely for display in UTC and user local time. */
export function formatUtcAndLocal(isoUtc: string): { utc: string; local: string } {
  const parsed = new Date(isoUtc);
  if (Number.isNaN(parsed.getTime())) {
    return { utc: isoUtc, local: isoUtc };
  }
  const utc = `${parsed.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
  const local = parsed.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });
  return { utc, local };
}

interface KpChartBar {
  readonly timeTag: string;
  readonly shortLabel: string;
  readonly kp: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly tone: 'ok' | 'warn' | 'bad';
}

function kpTone(kp: number): 'ok' | 'warn' | 'bad' {
  if (kp >= SPACE_WEATHER_THRESHOLDS.KP_MODERATE_STORM_MIN) return 'bad';
  if (kp > SPACE_WEATHER_THRESHOLDS.KP_QUIET_MAX) return 'warn';
  return 'ok';
}

/** Pure SVG bar geometry calculation for the 24-hour Kp timeline chart. */
export function computeKpChartBars(
  points: readonly KpTimelinePoint[],
  chartWidth: number,
  chartHeight: number,
): KpChartBar[] {
  if (points.length === 0) {
    return [];
  }
  const padX = 28;
  const padBottom = 26;
  const padTop = 14;
  const usableWidth = Math.max(40, chartWidth - padX * 2);
  const usableHeight = Math.max(40, chartHeight - padBottom - padTop);
  const slot = usableWidth / points.length;
  const barWidth = Math.max(8, Math.min(34, slot * 0.62));

  return points.map((point, index) => {
    const ratio = Math.max(0, Math.min(1, point.kp / 9));
    const barHeight = Math.max(4, ratio * usableHeight);
    const x = padX + index * slot + (slot - barWidth) / 2;
    const y = padTop + usableHeight - barHeight;
    return {
      timeTag: point.timeTag,
      shortLabel: point.timeTag.slice(11, 16) || point.timeTag,
      kp: point.kp,
      x: Number(x.toFixed(1)),
      y: Number(y.toFixed(1)),
      width: Number(barWidth.toFixed(1)),
      height: Number(barHeight.toFixed(1)),
      tone: kpTone(point.kp),
    };
  });
}
