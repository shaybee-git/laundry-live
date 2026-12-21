import { useReorder } from '@dhulai/api-client';
import type { OrderSummary } from '@dhulai/contracts';
import {
  Button,
  Card,
  Icon,
  PressableScale,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { statusTone } from '@/lib/order-status';

const STAR = '#C08A2B';

/** A finished order with Reorder and Rate (prototype `orders`, Past). */
export function PastOrderCard({ order }: { order: OrderSummary }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const reorder = useReorder();
  const delivered = order.status === 'DELIVERED';
  const when = f.dayMonth(order.deliveredAt ?? order.placedAt);
  const status = t(`orderStatus.${order.status}`);
  return (
    <PressableScale
      onPress={() => router.push(ROUTES.order(order.id))}
      accessibilityRole="button"
      accessibilityLabel={`${order.number}, ${status}, ${when}, ${order.summary}`}
    >
      <Card style={styles.card}>
        <View style={styles.row}>
          <Text variant="label">{order.number}</Text>
          <StatusPill label={status} tone={statusTone(order.status)} />
        </View>
        <Text variant="caption" tone="muted">
          {`${when} · ${order.summary}`}
        </Text>
        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button
              title={t('ordersScreen.reorder')}
              variant="secondary"
              small
              fullWidth
              loading={reorder.isPending}
              onPress={() =>
                reorder.mutate(order.id, {
                  onSuccess: () => {
                    toast.show(t('home.reordered'));
                    router.push(ROUTES.basket);
                  },
                })
              }
            />
          </View>
          {!delivered ? (
            <View style={styles.flex} />
          ) : order.myRating ? (
            <View style={[styles.flex, styles.rated]}>
              <Icon name="star" size="s" color={STAR} filled />
              <Text variant="caption" tone="muted">
                {t('ordersScreen.rated', { stars: order.myRating })}
              </Text>
            </View>
          ) : (
            <PressableScale
              onPress={() => router.push(ROUTES.rate(order.id))}
              accessibilityRole="button"
              accessibilityLabel={t('ordersScreen.rate')}
              style={[styles.flex, styles.rate, { backgroundColor: colors['warning-bg'] }]}
            >
              <Icon name="star" size="s" color={colors['warning-fg']} />
              <Text variant="label" tone={colors['warning-fg']} style={styles.rateLabel}>
                {t('ordersScreen.rate')}
              </Text>
            </PressableScale>
          )}
          <Text variant="caption" weight={700} style={styles.price}>
            {f.money(order.total)}
          </Text>
        </View>
      </Card>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  rated: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
  rate: {
    height: 44,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  rateLabel: { fontSize: 14 },
  price: { paddingLeft: 6 },
});
