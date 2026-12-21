'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { Text, type TextProps } from '../components/text';

export interface CountUpProps extends Omit<TextProps, 'children'> {
  value: number;
  /** Turns the running number into text, e.g. `(n) => formatPkr(n)`. */
  format?: (value: number) => string;
  durationMs?: number;
}

const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

/** Number that counts up to its value (ease-out cubic, 900 ms). Screen readers hear the final value. */
export function CountUp({
  value,
  format = (n) => String(Math.round(n)),
  durationMs = 900,
  ...text
}: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);
  useEffect(() => {
    if (reduceMotion) {
      from.current = value;
      return undefined;
    }
    const start = from.current;
    const began = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - began) / durationMs);
      const next = start + (value - start) * easeOutCubic(t);
      setShown(next);
      from.current = next;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduceMotion]);
  return (
    <Text tabular {...text}>
      <span aria-hidden="true">{format(reduceMotion ? value : shown)}</span>
      <span className="sr-only">{format(value)}</span>
    </Text>
  );
}
