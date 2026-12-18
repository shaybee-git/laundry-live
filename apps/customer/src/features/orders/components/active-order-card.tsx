import type { OrderSummary } from '@dhulai/contracts';
import { Card, PressableScale, ProgressBar, StatusPill, Text, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { isAwaitingPickup, statusTone } from '@/lib/order-status';

/** An order in progress: status, progress and what happens next (prototype `orders`, Active). */
export function ActiveOrderCard({ order }: { order: OrderSummary }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const live = order.etaMinutes !== null;
  const status = t(`orderStatus.${order.status}`);
  const detail = live
    ? order.etaMinutes === 0
      ? `${t('tracking.arrived')} · ${f.pieces(order.pieces)}`
      : t('ordersScreen.arriving', {
          minutes: order.etaMinutes ?? 0,
          pieces: f.pieces(order.pieces),
        })
    : isAwaitingPickup(order.status)
      ? t('ordersScreen.pickupWhen', {
          when: f.dayWindow(order.pickup),
          pieces: f.pieces(order.pieces),
        })
      : t('ordersScreen.inProgress', { status, pieces: f.pieces(order.pieces) });
  return (
    <PressableScale
      onPress={() => router.push(live ? ROUTES.track(order.id) : ROUTES.order(order.id))}
      accessibilityRole="button"
      accessibilityLabel={`${order.number}, ${status}. ${detail}. ${f.money(order.total)}`}
    >
      <Card style={[styles.card, live ? { boxShadow: `inset 0 0 0 2px ${colors.primary}` } : null]}>
        <View style={styles.row}>
          <Text variant="label">{order.number}</Text>
          <StatusPill label={status} tone={statusTone(order.status)} />
        </View>
        <ProgressBar progress={order.progress} accessibilityLabel={status} />
        <View style={styles.row}>
          <Text variant="caption" tone="muted" style={styles.flex} numberOfLines={1}>
            {detail}
          </Text>
          <Text variant="caption" weight={700}>
            {f.money(order.total)}
          </Text>
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  flex: { flex: 1 },
});
