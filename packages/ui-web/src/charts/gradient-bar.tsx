'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { type CSSProperties } from 'react';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { CHART_COLORS } from './chart-colors';

export interface GradientBarProps {
  /** 0–100. */
  percent: number;
  height?: number;
  radius?: number;
  playKey?: unknown;
}

/** Soft track with a blue gradient fill that grows from the start edge. */
export function GradientBar({ percent, height = 8, radius = 9, playKey }: GradientBarProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, percent));
  const r = Math.min(radius, height / 2);
  return (
    <div className="overflow-hidden bg-soft" style={{ height, borderRadius: r }}>
      <motion.div
        key={String(playKey)}
        initial={{ width: reduceMotion ? `${clamped}%` : 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 1, ease: MOTION.easeOut }}
        className="h-full bg-[linear-gradient(90deg,var(--g0),var(--g1))] rtl:bg-[linear-gradient(270deg,var(--g0),var(--g1))]"
        style={
          {
            borderRadius: r,
            '--g0': CHART_COLORS.barGradient[0],
            '--g1': CHART_COLORS.barGradient[1],
          } as CSSProperties
        }
      />
    </div>
  );
}
