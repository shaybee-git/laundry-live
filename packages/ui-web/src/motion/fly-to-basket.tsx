'use client';

import { MOTION } from '@dhulai/tokens';
import { motion } from 'motion/react';
import { type ReactNode, createContext, use, useCallback, useRef, useState } from 'react';
import { useReducedMotion } from '../lib/use-reduced-motion';

export interface Point {
  x: number;
  y: number;
}

interface Flight {
  id: number;
  from: Point;
  to: Point;
}

type Fly = (from: Point, to: Point, onLand?: () => void) => void;

const FlyContext = createContext<Fly | null>(null);

const DOT = 18;
/** How far above the straight line the arc rises (prototype: 90 px). */
const LIFT = 90;

/** Centre of an element in viewport coordinates, for `fly()`. */
export const centreOf = (element: Element): Point => {
  const box = element.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/**
 * Hosts the "fly to basket" dots above the page. Wrap the page once; call
 * `useFlyToBasket()` from an Add button with viewport points (`centreOf`).
 */
export function FlyToBasketProvider({ children }: { children: ReactNode }) {
  const reduceMotion = useReducedMotion();
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);
  const landings = useRef(new Map<number, () => void>());

  const land = useCallback((id: number) => {
    landings.current.get(id)?.();
    landings.current.delete(id);
    setFlights((current) => current.filter((f) => f.id !== id));
  }, []);

  const fly = useCallback<Fly>(
    (from, to, onLand) => {
      if (reduceMotion) {
        onLand?.();
        return;
      }
      const id = nextId.current;
      nextId.current += 1;
      if (onLand) landings.current.set(id, onLand);
      setFlights((current) => [...current, { id, from, to }]);
    },
    [reduceMotion],
  );

  return (
    <FlyContext value={fly}>
      {children}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-90">
        {flights.map(({ id, from, to }) => {
          const dx = to.x - from.x;
          const dy = to.y - from.y;
          return (
            <motion.span
              key={id}
              className="absolute rounded-full bg-[#9DB8FF] shadow-[0_0_0_4px_rgba(157,184,255,0.35)]"
              style={{ left: from.x - DOT / 2, top: from.y - DOT / 2, width: DOT, height: DOT }}
              initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
              animate={{
                x: [0, dx * 0.5, dx],
                y: [0, Math.min(0, dy) - LIFT, dy],
                scale: [1, 1.2, 0.4],
                opacity: [1, 1, 0.6],
              }}
              transition={{
                duration: MOTION.basketArc.duration / 1000,
                times: [0, 0.45, 1],
                ease: [0.5, 0, 0.5, 1],
              }}
              onAnimationComplete={() => land(id)}
            />
          );
        })}
      </div>
    </FlyContext>
  );
}

/** `fly(from, to, onLand)`: send a dot along an arc (650 ms), then call `onLand`. */
export function useFlyToBasket(): Fly {
  const fly = use(FlyContext);
  if (!fly) throw new Error('useFlyToBasket must be used inside <FlyToBasketProvider>');
  return fly;
}
