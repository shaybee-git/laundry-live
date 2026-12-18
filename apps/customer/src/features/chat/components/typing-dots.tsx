import { useTheme } from '@dhulai/ui';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

function Dot({ delay }: { delay: number }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const lift = useSharedValue(0);
  useEffect(() => {
    if (reduceMotion) return;
    lift.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(withTiming(-4, { duration: 250 }), withTiming(0, { duration: 250 })),
          -1,
        ),
      ),
    );
  }, [delay, lift, reduceMotion]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: lift.get() }] }));
  return <Animated.View style={[styles.dot, { backgroundColor: colors.muted }, style]} />;
}

/** Three bouncing dots while the rider is typing (prototype `.typing`). */
export function TypingDots({ label }: { label: string }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={label} accessibilityLiveRegion="polite">
      <Dot delay={0} />
      <Dot delay={150} />
      <Dot delay={300} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 4, padding: 14 },
  dot: { width: 7, height: 7, borderRadius: 4 },
});
