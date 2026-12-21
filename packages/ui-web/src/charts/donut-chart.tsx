'use client';

import { motion } from 'motion/react';
import { type ReactNode } from 'react';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface DonutSegment {
  value: number;
  color: string;
  label: string;
}

export interface DonutChartProps {
  segments: readonly DonutSegment[];
  size?: number;
  thickness?: number;
  /** Shown in the hole, e.g. the total. */
  center?: ReactNode;
  accessibilityLabel: string;
  playKey?: unknown;
}

const GAP = 4;

/** Ring of rounded segments with a small gap between them; sweeps in over 1.2 s. */
export function DonutChart({
  segments,
  size = 136,
  thickness = 18,
  center,
  accessibilityLabel,
  playKey,
}: DonutChartProps) {
  const reduceMotion = useReducedMotion();
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;
  const starts = segments.map(
    (_, i) => segments.slice(0, i).reduce((sum, s) => sum + s.value, 0) / total,
  );
  return (
    <div
      role="img"
      aria-label={accessibilityLabel}
      className="relative"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} aria-hidden="true" className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--dh-soft)"
          strokeWidth={thickness}
        />
        {segments.map((segment, i) => {
          const from = starts[i] ?? 0;
          const length = Math.max(0, (segment.value / total) * circumference - GAP);
          return (
            <motion.circle
              key={`${String(playKey)}-${segment.label}`}
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={segment.color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDashoffset={-from * circumference}
              initial={{
                strokeDasharray: reduceMotion ? `${length} ${circumference}` : `0 ${circumference}`,
              }}
              animate={{ strokeDasharray: `${length} ${circumference}` }}
              transition={{
                duration: 1.2 * (segment.value / total),
                delay: 1.2 * from,
                ease: 'linear',
              }}
            />
          );
        })}
      </svg>
      {center ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center">{center}</div>
      ) : null}
    </div>
  );
}
