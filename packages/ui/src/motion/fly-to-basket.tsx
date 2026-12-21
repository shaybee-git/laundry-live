import { MOTION } from '@dhulai/tokens';
import {
  type ReactNode,
  createContext,
  use,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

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
/** How far above the straight line the arc rises (prototype: 90 pt). */
const LIFT = 90;

function Dot({ flight, onDone }: { flight: Flight; onDone: (id: number) => void }) {
  const progress = useSharedValue(0);
  const dx = flight.to.x - flight.from.x;
  const dy = flight.to.y - flight.from.y;

  useEffect(() => {
    progress.value = withTiming(
      1,
      { duration: MOTION.basketArc.duration, easing: Easing.bezier(0.5, 0, 0.5, 1) },
      (finished) => {
        if (finished) scheduleOnRN(onDone, flight.id);
      },
    );
  }, [flight.id, onDone, progress]);

  const style = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.45, 1], [1, 1, 0.6]),
    transform: [
      { translateX: interpolate(progress.value, [0, 0.45, 1], [0, dx * 0.5, dx]) },
      { translateY: interpolate(progress.value, [0, 0.45, 1], [0, Math.min(0, dy) - LIFT, dy]) },
      { scale: interpolate(progress.value, [0, 0.45, 1], [1, 1.2, 0.4]) },
    ],
  }));

  return (
    <Animated.View
      style={[styles.dot, { left: flight.from.x - DOT / 2, top: flight.from.y - DOT / 2 }, style]}
    />
  );
}

/**
 * Hosts the "fly to basket" dots above the screen. Wrap the app (inside the
 * safe-area root) once; call `useFlyToBasket()` from an Add button with
 * window coordinates (`measureInWindow`) of the button and the basket dock.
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
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        {flights.map((flight) => (
          <Dot key={flight.id} flight={flight} onDone={land} />
        ))}
      </View>
    </FlyContext>
  );
}

/** `fly(from, to, onLand)`: send a dot along an arc (650 ms), then call `onLand`. */
export function useFlyToBasket(): Fly {
  const fly = use(FlyContext);
  if (!fly) throw new Error('useFlyToBasket must be used inside <FlyToBasketProvider>');
  return fly;
}

const styles = StyleSheet.create({
  dot: {
    position: 'absolute',
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    backgroundColor: '#9DB8FF',
    boxShadow: '0 0 0 4px rgba(157,184,255,0.35)',
  },
});
