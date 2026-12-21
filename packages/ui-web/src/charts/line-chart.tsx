'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { useId } from 'react';
import { useElementWidth } from '../lib/use-element-width';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { CHART_COLORS } from './chart-colors';

export interface LineChartProps {
  values: readonly number[];
  /** Optional comparison series, drawn dashed in amber. */
  compare?: readonly number[];
  height?: number;
  color?: string;
  /** Spoken summary, e.g. "Revenue rose from Rs 118k to Rs 186k". */
  accessibilityLabel: string;
  /** Change to replay the draw-in. */
  playKey?: unknown;
}

function points(
  values: readonly number[],
  width: number,
  height: number,
  min: number,
  max: number,
): string {
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const y = (v: number) => height - 6 - ((v - min) / (max - min || 1)) * (height - 18);
  return values.map((v, i) => `${i === 0 ? 'M' : 'L'}${i * step} ${y(v)}`).join(' ');
}

/** Line with a soft area fill and an optional dashed comparison; draws in from the left over 1.6 s. */
export function LineChart({
  values,
  compare,
  height = 120,
  color = CHART_COLORS.primary,
  accessibilityLabel,
  playKey,
}: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const all = [...values, ...(compare ?? [])];
  const max = Math.max(...all);
  const min = Math.min(...all) * 0.75;
  const line = points(values, width, height, min, max);
  return (
    <div ref={ref} role="img" aria-label={accessibilityLabel} style={{ height }}>
      {width > 0 ? (
        <svg width={width} height={height} aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-area`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={color} stopOpacity={0.32} />
              <stop offset="1" stopColor={color} stopOpacity={0} />
            </linearGradient>
            <clipPath id={`${id}-reveal`}>
              <motion.rect
                key={String(playKey)}
                x={0}
                y={0}
                height={height}
                initial={{ width: reduceMotion ? width : 0 }}
                animate={{ width }}
                transition={{ duration: 1.6, ease: MOTION.easeOut }}
              />
            </clipPath>
          </defs>
          {[0.25, 0.5, 0.75].map((f) => (
            <line
              key={f}
              x1={0}
              x2={width}
              y1={height * f}
              y2={height * f}
              stroke="var(--dh-c-divider)"
            />
          ))}
          <g clipPath={`url(#${id}-reveal)`}>
            <path d={`${line} L${width} ${height} L0 ${height} Z`} fill={`url(#${id}-area)`} />
            {compare ? (
              <path
                d={points(compare, width, height, min, max)}
                fill="none"
                stroke={CHART_COLORS.comparison}
                strokeWidth={2.2}
                strokeDasharray="5 5"
              />
            ) : null}
            <path
              d={line}
              fill="none"
              stroke={color}
              strokeWidth={2.6}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        </svg>
      ) : null}
    </div>
  );
}
