'use client';

import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'use-intl';
import { cn } from '../lib/cn';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  /** Called once all digits are in. The server checks the code; nothing is checked here. */
  onComplete?: (code: string) => void;
  length?: number;
  autoFocus?: boolean;
  testID?: string;
}

const onlyDigits = (text: string, length: number): string =>
  text.replace(/\D/g, '').slice(0, length);

/**
 * One-time code boxes. A single real input sits over the boxes, so paste,
 * autofill (`one-time-code`) and screen readers all work.
 */
export function OtpInput({
  value,
  onChange,
  onComplete,
  length = 4,
  autoFocus = false,
  testID,
}: OtpInputProps) {
  const t = useTranslations();
  const reduceMotion = useReducedMotion();
  const [focused, setFocused] = useState(false);
  const completed = useRef('');

  useEffect(() => {
    if (value.length === length && completed.current !== value) {
      completed.current = value;
      onComplete?.(value);
    }
    if (value.length < length) completed.current = '';
  }, [value, length, onComplete]);

  return (
    <div data-testid={testID} className="relative flex justify-between gap-2">
      <input
        value={value}
        onChange={(event) => onChange(onlyDigits(event.target.value, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        aria-label={t('field.otpLabel')}
        className="absolute inset-0 z-10 w-full cursor-text opacity-0"
      />
      {Array.from({ length }, (_, index) => {
        const digit = value[index] ?? '';
        const active = focused && index === Math.min(value.length, length - 1);
        return (
          <div
            key={index}
            aria-hidden="true"
            className={cn(
              'glass-card flex h-[82px] max-w-[74px] flex-1 items-center justify-center rounded-[22px] bg-card',
              digit || active
                ? 'shadow-[inset_0_0_0_2px_var(--dh-primary),var(--dh-c-card-shadow)]'
                : 'shadow-(--dh-c-card-shadow)',
            )}
          >
            {digit ? (
              <motion.span
                key={digit + index}
                initial={reduceMotion ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22 }}
                className="font-display text-[32px] font-bold tabular-nums text-ink"
              >
                {digit}
              </motion.span>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
