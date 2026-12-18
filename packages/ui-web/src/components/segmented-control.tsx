'use client';

import { motion } from 'motion/react';
import { useId } from 'react';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { TIMING } from '../motion/timing';

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** Spoken name of the whole control, e.g. "Appearance". */
  accessibilityLabel: string;
  testID?: string;
}

/** Glass track with a lens that springs to the chosen segment. */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
  testID,
}: SegmentedControlProps<T>) {
  const lens = useId();
  const reduceMotion = useReducedMotion();
  return (
    <div
      role="tablist"
      aria-label={accessibilityLabel}
      data-testid={testID}
      className="flex rounded-[16px] bg-(--dh-c-segment-track) p-1 shadow-(--dh-c-segment-track-shadow)"
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => {
              if (!selected) onChange(option.value);
            }}
            className="relative h-10 flex-1 rounded-[12px] font-display text-sm font-semibold focus-visible:outline-2 focus-visible:outline-primary"
          >
            {selected ? (
              <motion.span
                layoutId={lens}
                transition={reduceMotion ? { duration: 0 } : TIMING.spring}
                aria-hidden="true"
                className="absolute inset-0 rounded-[12px] bg-(--dh-c-segment-indicator) shadow-(--dh-c-segment-indicator-shadow)"
              />
            ) : null}
            <span
              className={
                selected
                  ? 'relative text-(--dh-c-segment-label-active) transition-colors duration-300'
                  : 'relative text-(--dh-c-segment-label) transition-colors duration-300'
              }
            >
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
