/** Motion tokens (master prompt §4). Durations in ms. */
export const MOTION = {
  press: { scale: 0.965, duration: 140 },
  /** Tabs, segmented controls, steppers: spring with ~1.4 overshoot, ~450 ms. */
  spring: { overshoot: 1.4, duration: 450 },
  screenPush: { fromScale: 1.06, duration: 420 },
  basketArc: { duration: 650 },
  ambientDrift: { duration: 16_000 },
  sheetRise: { duration: 450 },
  /** cubic-bezier(.2,.8,.2,1) from the prototype's `--ez`. */
  easeOut: [0.2, 0.8, 0.2, 1],
} as const;
