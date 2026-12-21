'use client';

import { type IconName } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { useId } from 'react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { cn } from '../lib/cn';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { TIMING } from '../motion/timing';

export interface TabItem<K extends string> {
  key: K;
  label: string;
  icon: IconName;
  badge?: number;
}

export interface TabBarProps<K extends string> {
  tabs: readonly TabItem<K>[];
  active: K;
  onChange: (key: K) => void;
  /** Lay out in the page flow instead of floating at the bottom of the screen (kit, docs). */
  inline?: boolean;
  testID?: string;
}

/** Floating glass tab bar with a lens that slides to the active tab. */
export function TabBar<K extends string>({
  tabs,
  active,
  onChange,
  inline = false,
  testID,
}: TabBarProps<K>) {
  const t = useTranslations();
  const lens = useId();
  const reduceMotion = useReducedMotion();
  return (
    <nav
      data-testid={testID}
      className={cn(
        'glass-bar flex h-[70px] items-center rounded-pill bg-(--dh-c-tab-bar-fill) px-1.5 shadow-(--dh-c-tab-bar-shadow)',
        !inline && 'fixed inset-x-[18px] bottom-[max(26px,env(safe-area-inset-bottom))] z-30',
      )}
    >
      {tabs.map((tab) => {
        const selected = tab.key === active;
        return (
          <button
            key={tab.key}
            type="button"
            aria-current={selected ? 'page' : undefined}
            aria-label={
              tab.badge ? `${tab.label}, ${t('tabs.badge', { count: tab.badge })}` : tab.label
            }
            onClick={() => onChange(tab.key)}
            className="relative flex h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[22px] font-body text-[11px] font-semibold focus-visible:outline-2 focus-visible:outline-primary"
            style={{ color: selected ? 'var(--dh-c-tab-label-active)' : 'var(--dh-c-tab-label)' }}
          >
            {selected ? (
              <motion.span
                layoutId={lens}
                transition={reduceMotion ? { duration: 0 } : TIMING.lens}
                aria-hidden="true"
                className="absolute inset-0 rounded-pill bg-(--dh-c-tab-indicator) shadow-(--dh-c-tab-indicator-shadow)"
              />
            ) : null}
            <span className="relative">
              <Icon name={tab.icon} filled={selected} />
            </span>
            <span className="relative">{tab.label}</span>
            {tab.badge ? (
              <span
                aria-hidden="true"
                className="absolute end-[28%] top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-(--dh-c-badge) px-1 text-[10px] font-bold text-white"
              >
                {tab.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </nav>
  );
}
