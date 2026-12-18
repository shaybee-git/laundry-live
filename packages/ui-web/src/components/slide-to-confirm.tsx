'use client';

import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useRef, useState } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';
import { TIMING } from '../motion/timing';

export interface SlideToConfirmProps {
  label: string;
  onConfirm: () => void;
  disabled?: boolean;
  testID?: string;
}

const KNOB = 52;
const INSET = 6;
const THRESHOLD = 0.85;

/**
 * Drag the knob to the end to confirm (rider hand-over). Keyboard and screen
 * reader users press the track instead: it is a real button.
 */
export function SlideToConfirm({
  label,
  onConfirm,
  disabled = false,
  testID,
}: SlideToConfirmProps) {
  const t = useTranslations();
  const track = useRef<HTMLButtonElement>(null);
  const [done, setDone] = useState(false);
  const x = useMotionValue(0);
  const travel = () => Math.max(0, (track.current?.offsetWidth ?? 0) - KNOB - INSET * 2);
  const labelOpacity = useTransform(x, (value) => {
    const max = travel();
    return max ? 1 - (value / max) * 0.9 : 1;
  });
  const confirm = () => {
    if (done || disabled) return;
    setDone(true);
    void animate(x, travel(), { duration: 0.14 });
    onConfirm();
  };
  return (
    <button
      ref={track}
      type="button"
      data-testid={testID}
      disabled={disabled}
      aria-label={label}
      aria-description={t('confirm.slideHint')}
      onClick={(event) => {
        // A click that ends a drag is not a second confirmation.
        if (event.detail === 0) confirm();
      }}
      className={cn(
        'glass-control relative flex h-16 w-full items-center justify-center rounded-pill bg-[rgba(49,92,245,0.82)] shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary',
        disabled && 'opacity-50',
      )}
    >
      <motion.span
        style={{ opacity: labelOpacity }}
        className="font-display text-base font-semibold text-white"
      >
        {label}
      </motion.span>
      <motion.span
        aria-hidden="true"
        drag={disabled || done ? false : 'x'}
        dragConstraints={track}
        dragElastic={0}
        dragMomentum={false}
        style={{ x, top: INSET, insetInlineStart: INSET, width: KNOB, height: KNOB }}
        onDragEnd={() => {
          if (x.get() >= travel() * THRESHOLD) confirm();
          else void animate(x, 0, TIMING.spring);
        }}
        className="absolute flex cursor-grab touch-none items-center justify-center rounded-full bg-white text-[#315CF5] shadow-[0_4px_12px_rgba(0,0,0,0.2)] active:cursor-grabbing"
      >
        <Icon name="chev" />
      </motion.span>
    </button>
  );
}
