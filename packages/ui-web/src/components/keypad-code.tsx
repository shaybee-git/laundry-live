'use client';

import { motion } from 'motion/react';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { useReducedMotion } from '../lib/use-reduced-motion';

export type KeypadCodeStatus = 'entering' | 'accepted' | 'rejected';

export interface KeypadCodeProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  /** Set by the caller after the server answers: blue boxes, or a shake. */
  status?: KeypadCodeStatus;
  testID?: string;
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'] as const;
const KEY =
  'flex h-[52px] items-center justify-center rounded-[16px] bg-(--dh-c-control-fill) font-display text-[22px] font-semibold text-ink active:opacity-60 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-primary';

/** Delivery code entry for riders (prototype `r-deliver`): four big boxes and a 3 × 4 keypad. */
export function KeypadCode({
  value,
  onChange,
  length = 4,
  status = 'entering',
  testID,
}: KeypadCodeProps) {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();
  const accepted = status === 'accepted';
  const press = (key: (typeof KEYS)[number]) => {
    if (key === 'del') onChange(value.slice(0, -1));
    else if (value.length < length) onChange(value + key);
  };
  return (
    <div data-testid={testID} className="flex flex-col gap-4">
      <motion.div
        animate={
          status === 'rejected' && !reduceMotion ? { x: [0, -10, 10, -8, 8, -4, 0] } : { x: 0 }
        }
        transition={{ duration: 0.36 }}
        role="status"
        aria-label={`${t('keypad.title')}: ${value.split('').join(' ')}`}
        className="flex justify-between gap-2"
        dir="ltr"
      >
        {Array.from({ length }, (_, i) => (
          <span
            key={i}
            aria-hidden="true"
            className={
              accepted
                ? 'flex h-[78px] max-w-[72px] flex-1 items-center justify-center rounded-[22px] bg-[#9DB8FF] font-display text-[30px] font-bold tabular-nums text-[#13204A]'
                : `flex h-[78px] max-w-[72px] flex-1 items-center justify-center rounded-[22px] bg-(--dh-c-control-fill) font-display text-[30px] font-bold tabular-nums text-ink ${i === value.length ? 'shadow-[inset_0_0_0_2px_#9DB8FF]' : ''}`
            }
          >
            {value[i] ?? ''}
          </span>
        ))}
      </motion.div>
      {/* Keypads read left to right in every language. */}
      <div className="grid grid-cols-3 gap-2" dir="ltr">
        {KEYS.map((key, i) =>
          key === '' ? (
            <span key={`blank-${i}`} />
          ) : (
            <button
              key={key}
              type="button"
              disabled={accepted}
              aria-label={key === 'del' ? t('keypad.delete') : t('keypad.digit', { digit: key })}
              onClick={() => press(key)}
              className={KEY}
            >
              {key === 'del' ? <Icon name="del" /> : key}
            </button>
          ),
        )}
      </div>
    </div>
  );
}
