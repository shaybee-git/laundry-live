'use client';

import { motion } from 'motion/react';
import { type Ref } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { TIMING } from '../motion/timing';

export interface BasketDockProps {
  /** Pieces in the basket. */
  count: number;
  /** Formatted total, for example "Rs 1,040" (the price comes from the API). */
  total: string;
  onPress: () => void;
  /** `light` (white button, kit) or `accent` (soft blue, customer screens). */
  buttonTone?: 'light' | 'accent';
  /** Ref on the button, so a "fly to basket" dot can be aimed at it. */
  targetRef?: Ref<HTMLButtonElement>;
  /** Lay out in the page flow instead of floating at the bottom of the screen (kit, docs). */
  inline?: boolean;
  testID?: string;
}

/** Dark glass dock with the basket summary and a "View basket" button (prototype `.dock`). */
export function BasketDock({
  count,
  total,
  onPress,
  buttonTone = 'light',
  targetRef,
  inline = false,
  testID,
}: BasketDockProps) {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();
  return (
    <div
      data-testid={testID}
      className={cn(
        'glass-sheet flex h-[70px] items-center gap-3 rounded-pill bg-(--dh-c-dock-fill) py-2 ps-[18px] pe-2 shadow-(--dh-c-dock-shadow)',
        !inline && 'fixed inset-x-4 bottom-[max(30px,env(safe-area-inset-bottom))] z-20',
      )}
    >
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="truncate font-body text-caption font-semibold text-[#C7D6FF]">
          {t('basket.pieces', { count })}
        </p>
        <motion.p
          key={count}
          initial={reduceMotion ? false : { scale: 1.18 }}
          animate={{ scale: 1 }}
          transition={TIMING.bump}
          className="origin-left truncate font-display text-label font-bold tabular-nums text-white"
        >
          {total}
        </motion.p>
      </div>
      <button
        ref={targetRef}
        type="button"
        onClick={onPress}
        className={cn(
          'flex h-[50px] items-center gap-2 rounded-[18px] px-4 font-body text-body font-bold text-[#0F1A3D] transition-transform duration-140 active:scale-[0.965] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
          buttonTone === 'light' ? 'bg-white' : 'bg-[#9DB8FF]',
        )}
      >
        <Icon name="bag" size="s" />
        {t('basket.view')}
      </button>
    </div>
  );
}
