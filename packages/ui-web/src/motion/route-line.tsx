'use client';

import { motion } from 'motion/react';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface RouteLineProps {
  /** Route points in the drawing's own coordinates. */
  points: readonly (readonly [number, number])[];
  width: number;
  height: number;
  color?: string;
  strokeWidth?: number;
  playKey?: unknown;
}

/** Route on the tracking map that draws itself from the shop to the customer (1.6 s). */
export function RouteLine({
  points,
  width,
  height,
  color = '#315CF5',
  strokeWidth = 5,
  playKey,
}: RouteLineProps) {
  const reduceMotion = useReducedMotion();
  const d = points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x} ${y}`).join(' ');
  return (
    <svg width={width} height={height} aria-hidden="true" className="max-w-full">
      <motion.path
        key={String(playKey)}
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduceMotion ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}
      />
    </svg>
  );
}
