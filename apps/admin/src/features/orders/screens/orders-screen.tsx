import { useAdminOrders, useAutoAssign } from '@dhulai/api-client';
import { AdminOrderFilter, type AdminOrderRow } from '@dhulai/contracts';
import {
  Button,
  Chip,
  EmptyState,
  Icon,
  StatusPill,
  type StatusTone,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { formatKarachiTime } from '@dhulai/utils';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { HeaderActions } from '@/components/header-actions';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';

const TONE: Readonly<Record<AdminOrderFilter, StatusTone>> = {
  unassigned: 'warning',
  late: 'danger',
  pickup: 'info',
  out: 'live',
};

function OrderCard({ order, now }: { order: AdminOrderRow; now: number }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const filter = order.filter ?? 'pickup';
  const when =
    order.lateMinutes !== null
      ? t('admin.orders.late', { minutes: order.lateMinutes })
      : filter === 'out' && order.etaMinutes !== null
        ? t('admin.orders.arriving', {
            time: formatKarachiTime(new Date(now + order.etaMinutes * 60_000)),
          })
        : f.window(order.window);
  return (
    <PressableCard
      onPress={() => router.push(ROUTES.assign(order.id))}
      style={[styles.card, filter === 'unassigned' && { borderWidth: 2, borderColor: '#C08A2B' }]}
      accessibilityLabel={`${order.number}, ${t(`admin.orders.status.${filter}`)}`}
      testID={`order-${order.number}`}
    >
      <View style={styles.row}>
        <Text variant="label" weight={700}>
          {order.number}
        </Text>
        <StatusPill tone={TONE[filter]} label={t(`admin.orders.status.${filter}`)} />
      </View>
      <Text variant="caption" tone="muted">
        {order.customerName} · {order.area} · {t('admin.orders.pcs', { count: order.pieces })}
      </Text>
      <View style={styles.row}>
        <View style={styles.when}>
          <Icon name="clock" size="s" color={colors.ink} />
          <Text variant="caption" weight={700}>
            {when}
          </Text>
        </View>
        <Text variant="caption" weight={700}>
          {f.money(order.total)} · {order.paymentLabel}
        </Text>
      </View>
    </PressableCard>
  );
}

/** Orders (prototype `a-orders`): filter chips, cards that open dispatch, auto-assign. */
export function OrdersScreen() {
  const t = useTranslations();
  const toast = useToast();
  const params = useLocalSearchParams<{ filter?: string }>();
  const initial = AdminOrderFilter.safeParse(params.filter);
  const [filter, setFilter] = useState<AdminOrderFilter>(
    initial.success ? initial.data : 'unassigned',
  );
  const orders = useAdminOrders(filter);
  // Arrival times are read against when the list was fetched.
  const now = orders.dataUpdatedAt;
  const autoAssign = useAutoAssign();

  const assignAll = () =>
    autoAssign.mutate(undefined, {
      onSuccess: ({ assigned }) => toast.show(t('admin.orders.assigned', { count: assigned })),
      onError: () => toast.show(t('app.errorBody')),
    });

  return (
    <Screen back={false} title={t('admin.tabs.orders')} trailing={<HeaderActions />}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
      >
        {AdminOrderFilter.options.map((key) => (
          <Chip
            key={key}
            label={t('admin.orders.chip', {
              filter: t(`admin.orders.filter.${key}`),
              count: orders.data?.counts[key] ?? 0,
            })}
            selected={filter === key}
            onPress={() => setFilter(key)}
          />
        ))}
      </ScrollView>
      <QueryState query={orders} rows={4}>
        {({ items }) => (
          <>
            {items.length ? (
              items.map((order) => <OrderCard key={order.id} order={order} now={now} />)
            ) : (
              <EmptyState title={t('admin.orders.emptyTitle')} body={t('admin.orders.emptyBody')} />
            )}
            {filter === 'unassigned' && items.length > 0 ? (
              <Button
                title={t('admin.orders.autoAssign', { count: items.length })}
                icon="sparkle"
                fullWidth
                loading={autoAssign.isPending}
                onPress={assignAll}
                testID="auto-assign"
              />
            ) : null}
          </>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingRight: 20 },
  card: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  when: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
