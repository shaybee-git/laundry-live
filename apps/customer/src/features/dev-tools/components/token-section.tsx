import { SHADOWS } from '@dhulai/tokens';
import { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useTheme } from '@/providers/theme-provider';

/** A glass card with a heading: card fill, 1 px rim and the theme's card shadow. */
export function TokenSection({ title, children }: { title: string; children: ReactNode }) {
  const { scheme } = useTheme();
  return (
    <View
      className="gap-3 rounded-card border border-rim bg-card p-4"
      style={{ boxShadow: SHADOWS[scheme].card }}
    >
      <Text accessibilityRole="header" className="font-display-semibold text-heading text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}
