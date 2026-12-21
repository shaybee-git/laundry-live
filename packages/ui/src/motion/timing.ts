import { MOTION } from '@dhulai/tokens';
import { Easing, ReduceMotion, type WithTimingConfig } from 'react-native-reanimated';

/**
 * Timing presets from the prototype's CSS curves. The "spring" is the
 * prototype's overshooting cubic-bezier(.34, 1.4, .5, 1), which keeps every
 * control's motion identical to the design instead of approximating it with a
 * physics spring. All presets follow the system Reduce Motion setting.
 */
const easeOut = Easing.bezier(...MOTION.easeOut);

export const TIMING = {
  /** Tabs, segmented controls, steppers, dots: overshoot ~1.4, 450 ms. */
  spring: {
    duration: MOTION.spring.duration,
    easing: Easing.bezier(0.34, 1.4, 0.5, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** Tab bar lens: same curve, 500 ms. */
  lens: {
    duration: 500,
    easing: Easing.bezier(0.34, 1.4, 0.5, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** Toggle knob: 350 ms. */
  knob: {
    duration: 350,
    easing: Easing.bezier(0.34, 1.4, 0.5, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** Press feedback: 140 ms. */
  press: { duration: MOTION.press.duration, easing: easeOut, reduceMotion: ReduceMotion.System },
  /** Sheets rising, banners: 450 ms ease-out. */
  rise: { duration: MOTION.sheetRise.duration, easing: easeOut, reduceMotion: ReduceMotion.System },
  /** Count bump on the basket dock (scale 1.18 at 40 %). */
  bump: {
    duration: 450,
    easing: Easing.bezier(0.34, 1.4, 0.5, 1),
    reduceMotion: ReduceMotion.System,
  },
  /** Fade, colour changes: 250 ms. */
  fade: { duration: 250, easing: easeOut, reduceMotion: ReduceMotion.System },
} as const satisfies Record<string, WithTimingConfig>;

export const EASE_OUT = easeOut;
