import { AMBIENT_BLOBS, type ThemeName } from '@dhulai/tokens';
import { withAlpha } from '../lib/color';

/**
 * Blob geometry from the prototype (`.amb b:nth-child(n)`) on a 390 pt wide
 * phone. The prototype softens solid circles with `filter: blur(50px)`; here
 * each blob is a radial gradient over a box `BLUR` larger on every side, which
 * looks the same and costs nothing per frame.
 */
const BLUR = 50;

interface BlobPlacement {
  size: number;
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
  /** Start offset in the 16 s drift loop (prototype `animation-delay`). */
  delay: number;
}

const PLACEMENTS: readonly BlobPlacement[] = [
  { size: 440, top: -160, right: -160, delay: 0 },
  { size: 380, bottom: 20, left: -170, delay: 5_000 },
  { size: 300, top: 330, right: -90, delay: 9_000 },
];

export interface Blob extends BlobPlacement {
  /** Size of the gradient box including the soft edge. */
  box: number;
  backgroundImage: string;
}

export function ambientBlobs(theme: ThemeName): Blob[] {
  return PLACEMENTS.map((placement, index) => {
    const colour = AMBIENT_BLOBS[theme][index];
    if (!colour) throw new Error(`Missing ambient blob ${index} for ${theme}`);
    const box = placement.size + BLUR * 2;
    const solid = Math.round(((placement.size / 2 - BLUR) / (box / 2)) * 100);
    return {
      ...placement,
      top: placement.top === undefined ? undefined : placement.top - BLUR,
      bottom: placement.bottom === undefined ? undefined : placement.bottom - BLUR,
      left: placement.left === undefined ? undefined : placement.left - BLUR,
      right: placement.right === undefined ? undefined : placement.right - BLUR,
      box,
      backgroundImage: `radial-gradient(circle closest-side, ${withAlpha(colour.color, colour.opacity)} ${solid}%, ${withAlpha(colour.color, 0)} 100%)`,
    };
  });
}
