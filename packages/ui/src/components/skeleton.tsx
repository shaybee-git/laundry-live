import { useEffect, useState } from 'react';
import { type DimensionValue, type LayoutChangeEvent, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../theme/theme-context';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: number;
  radius?: number;
}

/** Loading placeholder with a soft shine sweeping across (still with Reduce Motion). */
export function Skeleton({ width = '100%', height = 16, radius = 10 }: SkeletonProps) {
  const { c } = useTheme();
  const reduceMotion = useReducedMotion();
  const [measured, setMeasured] = useState(0);
  const x = useSharedValue(-1);
  useEffect(() => {
    if (reduceMotion || measured === 0) return;
    x.value = withRepeat(
      withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
      -1,
      false,
    );
    return () => cancelAnimation(x);
  }, [reduceMotion, measured, x]);
  const shine = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * measured }] }));
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={(e: LayoutChangeEvent) => setMeasured(e.nativeEvent.layout.width)}
      style={[styles.block, { width, height, borderRadius: radius, backgroundColor: c.skeleton }]}
    >
      {reduceMotion ? null : (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              backgroundImage: `linear-gradient(90deg, rgba(255,255,255,0) 0%, ${c['skeleton-shine']} 50%, rgba(255,255,255,0) 100%)`,
            },
            shine,
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({ block: { overflow: 'hidden' } });
