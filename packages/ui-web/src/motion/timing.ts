import { MOTION } from '@dhulai/tokens';
import { type Transition } from 'motion/react';

/** The prototype's overshooting curve, cubic-bezier(.34, 1.4, .5, 1). */
export const SPRING_EASE = [0.34, 1.4, 0.5, 1] as const;

/** Motion presets matching the mobile kit (`TIMING` in @dhulai/ui). */
export const TIMING = {
  /** Tabs, segmented controls, steppers, dots: overshoot ~1.4, 450 ms. */
  spring: { duration: MOTION.spring.duration / 1000, ease: SPRING_EASE },
  /** Tab bar lens: same curve, 500 ms. */
  lens: { duration: 0.5, ease: SPRING_EASE },
  /** Toggle knob: 350 ms. */
  knob: { duration: 0.35, ease: SPRING_EASE },
  /** Sheets rising, banners: 450 ms ease-out. */
  rise: { duration: MOTION.sheetRise.duration / 1000, ease: MOTION.easeOut },
  /** Count bump on the basket dock (scale 1.18 at 40 %). */
  bump: { duration: 0.45, ease: SPRING_EASE },
} satisfies Record<string, Transition>;
