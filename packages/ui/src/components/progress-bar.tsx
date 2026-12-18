import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { EASE_OUT } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

export interface ProgressBarProps {
  /** 0–1. */
  progress: number;
  accessibilityLabel: string;
}

/** 8 pt track whose fill grows over 1 s (prototype `.bar`). */
export function ProgressBar({ progress, accessibilityLabel }: ProgressBarProps) {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(1, progress));
  const width = useSharedValue(0);
  useEffect(() => {
    width.value = withTiming(clamped, { duration: 1000, easing: EASE_OUT });
  }, [clamped, width]);
  const fill = useAnimatedStyle(() => ({ width: `${width.value * 100}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      style={[styles.track, { backgroundColor: colors.soft }]}
    >
      <Animated.View style={[styles.fill, { backgroundColor: colors.primary }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { height: 8, borderRadius: 9, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 9 },
});
