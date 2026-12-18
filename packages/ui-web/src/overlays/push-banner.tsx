'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useTranslations } from 'use-intl';
import { BrandMark } from '../illustrations/brand-mark';
import { cn } from '../lib/cn';
import { TIMING } from '../motion/timing';

export interface PushBannerProps {
  title: string;
  body: string;
  visible: boolean;
  onPress?: () => void;
  /** Lay out in the page flow instead of dropping in at the top of the screen (kit, docs). */
  inline?: boolean;
}

/** Notification-style banner (rider arriving, order ready). */
export function PushBanner({ title, body, visible, onPress, inline = false }: PushBannerProps) {
  const t = useTranslations();
  const banner = (
    <button
      type="button"
      onClick={onPress}
      className="glass-sheet flex w-full items-center gap-3 rounded-[28px] bg-(--dh-c-push-fill) px-3.5 py-3 text-start text-(--dh-c-push-ink) shadow-(--dh-c-push-shadow) focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-[linear-gradient(180deg,#4A72FF,#2448D8)]">
        <BrandMark width={26} color="#FFFFFF" background="#2448D8" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline gap-2">
          <span className="min-w-0 flex-1 truncate font-display text-sm font-semibold">
            {title}
          </span>
          <span className="font-body text-caption opacity-60">{t('common.now')}</span>
        </span>
        <span className="line-clamp-2 font-body text-caption opacity-80">{body}</span>
      </span>
    </button>
  );
  if (inline) return visible ? banner : null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('fixed inset-x-2.5 top-2.5 z-70 mx-auto max-w-[560px]')}
    >
      <AnimatePresence>
        {visible ? (
          <motion.div
            initial={{ y: -140 }}
            animate={{ y: 0 }}
            exit={{ y: -140 }}
            transition={TIMING.lens}
          >
            {banner}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
