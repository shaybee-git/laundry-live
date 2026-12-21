import { type ReactNode, useState } from 'react';
import {
  type GestureResponderEvent,
  Pressable,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

export interface PressableDimProps extends Omit<PressableProps, 'style' | 'children'> {
  style?: StyleProp<ViewStyle>;
  /** Extra style while held, e.g. a lower opacity. */
  pressedStyle?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Pressable with a pressed style. It keeps the pressed state itself and
 * passes a plain style array, because the NativeWind wrapper around
 * Pressable drops function styles (`style={({ pressed }) => …}`) on device.
 */
export function PressableDim({
  style,
  pressedStyle,
  onPressIn,
  onPressOut,
  children,
  ...rest
}: PressableDimProps) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      {...rest}
      onPressIn={(event: GestureResponderEvent) => {
        setPressed(true);
        onPressIn?.(event);
      }}
      onPressOut={(event: GestureResponderEvent) => {
        setPressed(false);
        onPressOut?.(event);
      }}
      style={[style, pressed && pressedStyle]}
    >
      {children}
    </Pressable>
  );
}
