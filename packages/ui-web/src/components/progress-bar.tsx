'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface ProgressBarProps {
  /** 0–1. */
  progress: number;
  accessibilityLabel: string;
}

/** 8 px bar that grows to its value over 1 s. */
export function ProgressBar({ progress, accessibilityLabel }: ProgressBarProps) {
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, progress));
  return (
    <div
      role="progressbar"
      aria-label={accessibilityLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className="h-2 overflow-hidden rounded-[9px] bg-soft"
    >
      <motion.div
        initial={reduceMotion ? false : { width: 0 }}
        animate={{ width: `${clamped * 100}%` }}
        transition={{ duration: 1, ease: MOTION.easeOut }}
        className="h-full rounded-[9px] bg-primary"
      />
    </div>
  );
}
