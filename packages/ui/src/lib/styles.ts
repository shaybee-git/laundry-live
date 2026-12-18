import type { ViewStyle } from 'react-native';

/** Fills the parent. React Native 0.88 removed `StyleSheet.absoluteFillObject`. */
export const FILL = {
  position: 'absolute',
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const satisfies ViewStyle;
