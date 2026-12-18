import { useEffect } from 'react';
import {
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { EASE_OUT } from '../motion/timing';

/**
 * 0 → 1 progress that charts use to draw themselves in (prototype: 0.8–1.6 s
 * ease-out). Starts at 1 with Reduce Motion. Changing `playKey` replays it.
 */
export function useDrawIn(durationMs: number, delayMs = 0, playKey?: unknown): SharedValue<number> {
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(reduceMotion ? 1 : 0);
  useEffect(() => {
    if (reduceMotion) {
      progress.value = 1;
      return;
    }
    progress.value = 0;
    progress.value = withDelay(delayMs, withTiming(1, { duration: durationMs, easing: EASE_OUT }));
  }, [durationMs, delayMs, playKey, reduceMotion, progress]);
  return progress;
}
