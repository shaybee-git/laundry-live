import { MOTION, THEMES, type ThemeName } from '@dhulai/tokens';
import { BlurTargetView } from 'expo-blur';
import { type ReactNode, useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  type SharedValue,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/theme-context';
import { ambientBlobs, type Blob } from './ambient-blobs';
import { useGlass } from './glass-context';

const THEME_FADE_MS = 500;
const DRIFT = { x: -40, y: 50, scale: 1.15 } as const;

function DriftingBlob({ blob, drift }: { blob: Blob; drift: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: DRIFT.x * drift.value },
      { translateY: DRIFT.y * drift.value },
      { scale: 1 + (DRIFT.scale - 1) * drift.value },
    ],
  }));
  return (
    <Animated.View
      style={[
        styles.blob,
        {
          width: blob.box,
          height: blob.box,
          top: blob.top,
          bottom: blob.bottom,
          left: blob.left,
          right: blob.right,
          backgroundImage: blob.backgroundImage,
        },
        style,
      ]}
    />
  );
}

function AmbientLayer({ theme, animate }: { theme: ThemeName; animate: boolean }) {
  const blobs = ambientBlobs(theme);
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: THEMES[theme].field }]}>
      {blobs.map((blob) => (
        <BlobWithLoop key={`${blob.size}-${blob.delay}`} blob={blob} animate={animate} />
      ))}
    </View>
  );
}

function BlobWithLoop({ blob, animate }: { blob: Blob; animate: boolean }) {
  const drift = useSharedValue(0);
  useEffect(() => {
    if (!animate) {
      cancelAnimation(drift);
      drift.value = 0;
      return;
    }
    drift.value = withDelay(
      blob.delay,
      withRepeat(
        withTiming(1, {
          duration: MOTION.ambientDrift.duration,
          easing: Easing.inOut(Easing.ease),
          reduceMotion: ReduceMotion.System,
        }),
        -1,
        true,
      ),
    );
    return () => cancelAnimation(drift);
  }, [animate, blob.delay, drift]);
  return <DriftingBlob blob={blob} drift={drift} />;
}

export interface GlassBackdropProps {
  /** Freeze the drift (screenshots, tests). Reduce Motion freezes it too. */
  still?: boolean;
}

/**
 * The ice-blue (light) or deep-navy (dark) field with drifting light blobs,
 * placed behind every screen. Switching theme cross-fades the two fields.
 * On Android it is also the surface that glass views blur.
 */
export function GlassBackdrop({ still = false }: GlassBackdropProps) {
  const { scheme } = useTheme();
  const { targetRef } = useGlass();
  const reduceMotion = useReducedMotion();
  const dark = useSharedValue(scheme === 'dark' ? 1 : 0);

  useEffect(() => {
    const target = scheme === 'dark' ? 1 : 0;
    dark.value = reduceMotion
      ? target
      : withTiming(target, { duration: THEME_FADE_MS, easing: Easing.bezier(...MOTION.easeOut) });
  }, [scheme, reduceMotion, dark]);

  const darkLayer = useAnimatedStyle(() => ({ opacity: dark.value }));
  const animate = !still && !reduceMotion;

  return (
    <BlurTargetView ref={targetRef} pointerEvents="none" style={StyleSheet.absoluteFill}>
      <AmbientLayer theme="light" animate={animate && scheme === 'light'} />
      <Animated.View style={[StyleSheet.absoluteFill, darkLayer]}>
        <AmbientLayer theme="dark" animate={animate && scheme === 'dark'} />
      </Animated.View>
    </BlurTargetView>
  );
}

export interface ScreenBackdropProps {
  children: ReactNode;
  /** Freeze the drift (screenshots, tests). Reduce Motion freezes it too. */
  still?: boolean;
}

/**
 * The same field and blobs, painted inside one screen. Navigators wrap every
 * screen in it (`screenLayout`), so a screen is solid while it slides in and
 * the one below never shows through it.
 */
export function ScreenBackdrop({ children, still = false }: ScreenBackdropProps) {
  const { scheme } = useTheme();
  const reduceMotion = useReducedMotion();
  const dark = useSharedValue(scheme === 'dark' ? 1 : 0);

  useEffect(() => {
    const target = scheme === 'dark' ? 1 : 0;
    dark.value = reduceMotion
      ? target
      : withTiming(target, { duration: THEME_FADE_MS, easing: Easing.bezier(...MOTION.easeOut) });
  }, [scheme, reduceMotion, dark]);

  const darkLayer = useAnimatedStyle(() => ({ opacity: dark.value }));
  const animate = !still && !reduceMotion;

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <AmbientLayer theme="light" animate={animate && scheme === 'light'} />
        <Animated.View style={[StyleSheet.absoluteFill, darkLayer]}>
          <AmbientLayer theme="dark" animate={animate && scheme === 'dark'} />
        </Animated.View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  blob: { position: 'absolute' },
  screen: { flex: 1, overflow: 'hidden' },
});
