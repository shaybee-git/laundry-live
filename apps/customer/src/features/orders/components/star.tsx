import { Icon, PressableScale, selectionHaptic } from '@dhulai/ui';
import { useEffect } from 'react';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const ON = '#C08A2B';
const OFF = '#CBD5E1';

/** One rating star that pops on a spring when chosen (prototype `.star`). */
export function Star({ on, label, onPress }: { on: boolean; label: string; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(on ? 1.12 : 1);
  useEffect(() => {
    scale.set(
      reduceMotion ? (on ? 1.12 : 1) : withSpring(on ? 1.12 : 1, { damping: 9, stiffness: 260 }),
    );
  }, [on, reduceMotion, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <PressableScale
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      hitSlop={4}
    >
      <Animated.View style={style}>
        <Icon name="star" size="xl" color={on ? ON : OFF} filled={on} />
      </Animated.View>
    </PressableScale>
  );
}
