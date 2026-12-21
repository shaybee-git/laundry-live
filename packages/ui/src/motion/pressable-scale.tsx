import { MOTION } from '@dhulai/tokens';
import { type ReactNode } from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { tapHaptic } from './haptics';
import { TIMING } from './timing';

export interface PressableScaleProps extends Omit<PressableProps, 'style' | 'children'> {
  /** Scale while pressed: 0.965 for buttons (default), 0.92 for icon buttons. */
  pressedScale?: number;
  /** Light haptic on press. */
  haptic?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Pressable that shrinks slightly while held (140 ms) and gives a light haptic. */
export function PressableScale({
  pressedScale = MOTION.press.scale,
  haptic = true,
  onPressIn,
  onPressOut,
  style,
  children,
  disabled,
  ...rest
}: PressableScaleProps) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePressIn = (event: GestureResponderEvent) => {
    scale.set(withTiming(pressedScale, TIMING.press));
    if (haptic) tapHaptic();
    onPressIn?.(event);
  };
  const handlePressOut = (event: GestureResponderEvent) => {
    scale.set(withTiming(1, TIMING.press));
    onPressOut?.(event);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      accessibilityState={{ disabled: disabled ?? false, ...rest.accessibilityState }}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[style, animated]}
    >
      {children}
    </AnimatedPressable>
  );
}
