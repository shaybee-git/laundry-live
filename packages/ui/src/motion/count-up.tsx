import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'react-native-reanimated';
import { Text, type TextProps } from '../components/text';

export interface CountUpProps extends Omit<TextProps, 'children'> {
  value: number;
  /** Turns the running number into text, e.g. `(n) => formatPkr(n)`. */
  format?: (value: number) => string;
  durationMs?: number;
}

const easeOutCubic = (t: number): number => 1 - (1 - t) ** 3;

/** A number that counts up to its value (charts, totals). Jumps straight there with Reduce Motion. */
export function CountUp({
  value,
  format = (n) => String(Math.round(n)),
  durationMs = 900,
  ...text
}: CountUpProps) {
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? value : 0);
  const from = useRef(shown);

  useEffect(() => {
    if (reduceMotion) {
      from.current = value;
      return undefined;
    }
    const start = from.current;
    const began = Date.now();
    let frame = 0;
    const tick = () => {
      const t = Math.min(1, (Date.now() - began) / durationMs);
      const next = start + (value - start) * easeOutCubic(t);
      setShown(next);
      from.current = next;
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, durationMs, reduceMotion]);

  return (
    <Text tabular accessibilityLabel={format(value)} {...text}>
      {format(reduceMotion ? value : shown)}
    </Text>
  );
}
