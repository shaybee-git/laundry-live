import { useEffect, useMemo } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { FILL } from '../lib/styles';

/** Prototype success screen: 46 pieces in four colours. */
const COLOURS = ['#9DB8FF', '#FFFFFF', '#DCE6FF', '#6E946B'] as const;
const COUNT = 46;

interface Piece {
  left: number;
  colour: string;
  delay: number;
  duration: number;
}

function Fall({ piece, height }: { piece: Piece; height: number }) {
  const progress = useSharedValue(0);
  useEffect(() => {
    progress.value = withDelay(
      piece.delay,
      withTiming(1, { duration: piece.duration, easing: Easing.linear }),
    );
  }, [piece, progress]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: progress.value * (height + 40) },
      { rotate: `${progress.value * 720}deg` },
    ],
  }));
  return (
    <Animated.View
      style={[styles.piece, { left: `${piece.left}%`, backgroundColor: piece.colour }, style]}
    />
  );
}

/** Small deterministic PRNG (mulberry32) seeded from a string. */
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
 * Confetti for the order-placed moment. Renders nothing with Reduce Motion.
 * Change `playKey` to drop a new batch.
 */
export function Confetti({ playKey = 0 }: { playKey?: number | string }) {
  const reduceMotion = useReducedMotion();
  const { height } = useWindowDimensions();
  const pieces = useMemo<Piece[]>(() => {
    // Seeded from the key, so each batch differs but rendering stays pure.
    const random = seededRandom(String(playKey));
    return Array.from({ length: COUNT }, (_, i) => ({
      left: random() * 100,
      colour: COLOURS[i % COLOURS.length] ?? COLOURS[0],
      delay: random() * 900,
      duration: 2000 + random() * 1600,
    }));
  }, [playKey]);
  if (reduceMotion) return null;
  return (
    <View pointerEvents="none" style={styles.layer}>
      {pieces.map((piece, i) => (
        <Fall key={`${String(playKey)}-${i}`} piece={piece} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  layer: { ...FILL, overflow: 'hidden' },
  piece: { position: 'absolute', top: -20, width: 9, height: 14, borderRadius: 3 },
});
