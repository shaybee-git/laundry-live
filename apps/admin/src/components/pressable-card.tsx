import { Card, PressableScale } from '@dhulai/ui';
import { type ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

export interface PressableCardProps {
  onPress: () => void;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  selected?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
  children: ReactNode;
}

/** A glass card that presses in (prototype `.card.press`). */
export function PressableCard({
  onPress,
  accessibilityLabel,
  accessibilityHint,
  selected,
  disabled,
  style,
  testID,
  children,
}: PressableCardProps) {
  return (
    <PressableScale
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected: Boolean(selected), disabled: Boolean(disabled) }}
      testID={testID}
    >
      <Card selected={selected} style={style}>
        {children}
      </Card>
    </PressableScale>
  );
}
