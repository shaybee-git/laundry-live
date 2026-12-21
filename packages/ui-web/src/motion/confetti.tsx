'use client';

import { useMemo } from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '../lib/use-reduced-motion';

const COLOURS = ['#9DB8FF', '#FFFFFF', '#DCE6FF', '#6E946B'] as const;
const COUNT = 46;

/** Small seeded generator, so a given `playKey` always drops the same pieces. */
function seededRandom(seed: string): () => number {
  let state = [...seed].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 2654435761), 1779033703);
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pieces fall and spin across the parent (which needs `position: relative`
 * or fixed). Off under Reduce Motion. Change `playKey` to drop a new batch.
 */
export function Confetti({ playKey = 0 }: { playKey?: number | string }) {
  const reduceMotion = useReducedMotion();
  const pieces = useMemo(() => {
    const random = seededRandom(String(playKey));
    return Array.from({ length: COUNT }, (_, i) => ({
      left: random() * 100,
      colour: COLOURS[i % COLOURS.length] ?? COLOURS[0],
      delay: random() * 0.9,
      duration: 2 + random() * 1.6,
    }));
  }, [playKey]);
  if (reduceMotion) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {pieces.map((piece, i) => (
        <motion.span
          key={`${String(playKey)}-${i}`}
          className="absolute -top-5 h-3.5 w-[9px] rounded-[3px]"
          style={{ left: `${piece.left}%`, background: piece.colour }}
          initial={{ y: 0, rotate: 0 }}
          animate={{ y: '110vh', rotate: 720 }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: 'linear' }}
        />
      ))}
    </div>
  );
}
