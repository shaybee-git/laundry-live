import type { PaymentMethod } from '@dhulai/contracts';
import { Card, Icon, PressableScale, Radio, Text, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';

const ICON = {
  card: 'card',
  wallet: 'wallet',
  jazzcash: 'wallet',
  easypaisa: 'wallet',
  apple_pay: 'phone',
  google_pay: 'phone',
  cod: 'cash',
} as const;

/** One way to pay, with a radio (prototype `payment` rows). */
export function MethodRow({
  method,
  detail,
  selected,
  onPress,
}: {
  method: PaymentMethod;
  detail: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const card = method.kind === 'card';
  return (
    <PressableScale
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={`${method.label}, ${detail}`}
      testID={`method-${method.kind}`}
    >
      <Card selected={selected} style={styles.row}>
        <View style={[styles.tile, { backgroundColor: card ? '#172554' : colors.soft }]}>
          {card ? (
            <Text weight={800} tone="#FFFFFF" style={styles.brand}>
              {method.brand ?? 'CARD'}
            </Text>
          ) : (
            <Icon name={ICON[method.kind]} color={colors.primary} />
          )}
        </View>
        <View style={styles.body}>
          <Text weight={700}>{method.label}</Text>
          <Text variant="caption" tone="muted">
            {detail}
          </Text>
        </View>
        <Radio selected={selected} accessibilityLabel={method.label} />
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  tile: { width: 46, height: 46, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  brand: { fontSize: 11 },
  body: { flex: 1 },
});
