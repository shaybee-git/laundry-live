'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface CheckDrawProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  /** Change to replay the stroke. */
  playKey?: number | string;
}

/** Tick that draws itself (700 ms after a 300 ms pause), used on success screens. */
export function CheckDraw({
  size = 50,
  color = '#172554',
  strokeWidth = 2.6,
  playKey = 0,
}: CheckDrawProps) {
  const reduceMotion = useReducedMotion();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <motion.path
        key={playKey}
        d="M5 12.5 10 17 19 7"
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduceMotion ? 1 : 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.7, delay: 0.3, ease: MOTION.easeOut }}
      />
    </svg>
  );
}
