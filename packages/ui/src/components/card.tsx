import { type ReactNode } from 'react';
import { type StyleProp, StyleSheet, type ViewStyle } from 'react-native';
import { GlassView } from '../glass/glass-view';
import { useTheme } from '../theme/theme-context';

export interface CardProps {
  children?: ReactNode;
  /** Blue ring for the chosen option in a list of cards (prototype `.sel`). */
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** Frosted card: radius 24, padding 16, light rim and soft navy shadow. */
export function Card({ children, selected = false, style, testID }: CardProps) {
  const { colors, c, scheme } = useTheme();
  const ring = selected
    ? `inset 0 0 0 2px ${scheme === 'dark' ? '#7FA8FF' : colors.primary}, 0 10px 30px ${scheme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(23,37,84,0.18)'}`
    : c['card-shadow'];
  return (
    <GlassView
      testID={testID}
      level="card"
      style={[
        styles.card,
        { borderColor: selected ? 'transparent' : colors.rim, boxShadow: ring },
        style,
      ]}
    >
      {children}
    </GlassView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 24, padding: 16, borderWidth: 1 },
});
