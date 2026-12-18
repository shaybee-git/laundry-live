'use client';

import { AnimatePresence, motion } from 'motion/react';
import { type MouseEvent } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { TIMING } from '../motion/timing';

export interface QuantityStepperProps {
  /** Name of the item, used in spoken labels ("Add one Shirt"). */
  itemName: string;
  count: number;
  onChange: (count: number) => void;
  max?: number;
  /** Called when "Add" is pressed (0 → 1); use it to start the fly-to-basket dot. */
  onAdd?: (event: MouseEvent<HTMLButtonElement>) => void;
  testID?: string;
}

const STEP =
  'flex size-[34px] items-center justify-center rounded-[11px] active:bg-white/15 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-white';

/** "Add" until the first piece, then a blue − count + stepper; the count bumps on change. */
export function QuantityStepper({
  itemName,
  count,
  onChange,
  max = 99,
  onAdd,
  testID,
}: QuantityStepperProps) {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();
  const change = (next: number) => onChange(Math.max(0, Math.min(max, next)));

  if (count === 0) {
    return (
      <button
        type="button"
        data-testid={testID}
        aria-label={t('basket.increase', { item: itemName })}
        onClick={(event) => {
          onAdd?.(event);
          change(1);
        }}
        className="inline-flex h-10 items-center gap-1.5 self-start rounded-[14px] bg-(--dh-c-add-fill) px-3.5 font-display text-sm font-semibold text-(--dh-c-add-ink) transition-transform duration-140 active:scale-[0.965] focus-visible:outline-2 focus-visible:outline-primary"
      >
        <Icon name="plus" size="s" />
        {t('basket.add')}
      </button>
    );
  }

  return (
    <div
      data-testid={testID}
      role="group"
      aria-label={t('basket.quantity', { count, item: itemName })}
      className="inline-flex items-center gap-0.5 self-start rounded-[14px] bg-(image:--dh-c-primary-gradient) p-[3px] text-white"
    >
      <button
        type="button"
        aria-label={t('basket.decrease', { item: itemName })}
        onClick={() => change(count - 1)}
        className={STEP}
      >
        <Icon name="minus" size="s" />
      </button>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.output
          key={count}
          aria-live="polite"
          initial={reduceMotion ? false : { scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={TIMING.bump}
          className="min-w-[22px] text-center font-display text-[15px] font-bold tabular-nums"
        >
          {count}
        </motion.output>
      </AnimatePresence>
      <button
        type="button"
        aria-label={t('basket.increase', { item: itemName })}
        disabled={count >= max}
        onClick={() => change(count + 1)}
        className={STEP}
      >
        <Icon name="plus" size="s" />
      </button>
    </div>
  );
}
