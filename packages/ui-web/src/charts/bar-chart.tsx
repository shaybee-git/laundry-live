'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { useId } from 'react';
import { useElementWidth } from '../lib/use-element-width';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { CHART_COLORS } from './chart-colors';

export interface BarChartProps {
  values: readonly number[];
  /** Index of the highlighted bar (gradient); the others are a soft blue. */
  highlight?: number;
  /** Labels under the bars; empty strings leave a gap. */
  labels?: readonly string[];
  height?: number;
  accessibilityLabel: string;
  playKey?: unknown;
}

const GAP = 5;
const LABEL_HEIGHT = 18;
const MIN_BAR = 4;

/** Vertical bars that grow in one after another. */
export function BarChart({
  values,
  highlight = -1,
  labels,
  height = 110,
  accessibilityLabel,
  playKey,
}: BarChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const reduceMotion = useReducedMotion();
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const plot = height - (labels ? LABEL_HEIGHT : 0);
  const max = Math.max(...values, 1);
  const barWidth = values.length ? (width - GAP * (values.length - 1)) / values.length : 0;
  return (
    <div ref={ref} role="img" aria-label={accessibilityLabel}>
      <svg width={width} height={plot} aria-hidden="true" className="block">
        <defs>
          <linearGradient id={`${id}-bar`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={CHART_COLORS.barGradient[0]} />
            <stop offset="1" stopColor={CHART_COLORS.barGradient[1]} />
          </linearGradient>
        </defs>
        {width > 0
          ? values.map((v, i) => {
              const full = Math.max(MIN_BAR, (v / max) * plot);
              return (
                <motion.rect
                  key={`${String(playKey)}-${i}`}
                  x={i * (barWidth + GAP)}
                  width={barWidth}
                  rx={7}
                  fill={i === highlight ? `url(#${id}-bar)` : CHART_COLORS.barMuted}
                  initial={reduceMotion ? { y: plot - full, height: full } : { y: plot, height: 0 }}
                  animate={{ y: plot - full, height: full }}
                  transition={{ duration: 0.8, delay: i * 0.035, ease: MOTION.easeOut }}
                />
              );
            })
          : null}
      </svg>
      {labels ? (
        <div
          className="flex items-end"
          style={{ gap: GAP, height: LABEL_HEIGHT }}
          dir="ltr"
          aria-hidden="true"
        >
          {labels.map((label, i) => (
            <span key={i} className="flex-1 text-center font-body text-[10px] leading-3 text-muted">
              {label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
