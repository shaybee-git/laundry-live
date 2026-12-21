import { type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { Towels } from '../illustrations/towels';
import { Button } from './button';
import { Text } from './text';

export interface EmptyStateProps {
  title: string;
  body?: string;
  /** Art above the title; towels by default. */
  art?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
}

/** Friendly empty list: art, a heading, one line and an optional action. */
export function EmptyState({ title, body, art, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      {art ?? <Towels width={180} />}
      <Text variant="heading" align="center" accessibilityRole="header">
        {title}
      </Text>
      {body ? (
        <Text variant="body" tone="muted" align="center">
          {body}
        </Text>
      ) : null}
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', gap: 12, paddingVertical: 24, paddingHorizontal: 12 },
});
