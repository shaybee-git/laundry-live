import { usePartnerMe, useVendorOrders } from '@dhulai/api-client';
import type { VendorOrder } from '@dhulai/contracts';
import { Card, Icon, IconButton, SegmentedControl, StatusPill, Text, useTheme } from '@dhulai/ui';
import { formatKarachiTime } from '@dhulai/utils';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { STAGE_TONE, type VendorTab, tabOf } from '../components/stage';

function OrderCard({ order }: { order: VendorOrder }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  return (
    <PressableCard
      onPress={() => router.push(ROUTES.vendorOrder(order.id))}
      accessibilityLabel={`${order.number}, ${t(`partner.stage.${order.stage}`)}`}
      style={styles.order}
      testID={`vendor-order-${order.number}`}
    >
      <View style={styles.row}>
        <Text variant="label" weight={700}>
          {order.number}
        </Text>
        <StatusPill
          tone={STAGE_TONE[order.stage]}
          label={t(
            order.stage === 'ready' ? 'partner.stage.readyPickup' : `partner.stage.${order.stage}`,
          )}
        />
      </View>
      <Text variant="caption" tone="muted">
        {order.customerName} · {f.pieces(order.pieces)} · {order.itemsSummary}
      </Text>
      <View style={styles.row}>
        <View style={styles.due}>
          <Icon name="clock" size="s" color={colors.ink} />
          <Text variant="caption" weight={700}>
            {t('partner.vendor.due', { time: formatKarachiTime(new Date(order.due)) })}
          </Text>
        </View>
        {order.careNotes ? (
          <Text variant="caption" tone="muted" numberOfLines={1} style={styles.notes}>
            {order.careNotes}
          </Text>
        ) : null}
      </View>
    </PressableCard>
  );
}

/** Laundry partner home (prototype `v-home`): today's bags by stage. */
export function VendorOrdersScreen() {
  const t = useTranslations();
  const f = useFormat();
  const { colors, scheme, setPreference } = useTheme();
  const orders = useVendorOrders();
  const [tab, setTab] = useState<VendorTab>('new');
  const me = usePartnerMe();
  const vendor = me.data?.role === 'vendor' ? me.data : null;

  return (
    <Screen
      back={false}
      title={t('partner.vendor.title')}
      leading={
        <View>
          <Text variant="caption" tone="muted">
            {t('partner.auth.vendor')}
          </Text>
          <Text variant="label" weight={700}>
            {vendor ? `${vendor.shopName} · ${vendor.area}` : ''}
          </Text>
        </View>
      }
      trailing={
        <IconButton
          icon={scheme === 'dark' ? 'sun' : 'moon'}
          accessibilityLabel={t('theme.title')}
          onPress={() => setPreference(scheme === 'dark' ? 'light' : 'dark')}
        />
      }
    >
      <QueryState query={orders} rows={3}>
        {({ stats, items }) => {
          const count = (key: VendorTab) => items.filter((o) => tabOf(o.stage) === key).length;
          const list = items.filter((o) => tabOf(o.stage) === tab);
          return (
            <>
              <View style={styles.stats}>
                {[
                  [t('partner.vendor.inShop'), String(stats.inShop)],
                  [t('partner.vendor.ready'), String(stats.ready)],
                  [t('partner.vendor.earned'), f.money(stats.earnedToday)],
                ].map(([label, value]) => (
                  <Card key={label} style={styles.stat}>
                    <Text variant="caption" tone="muted">
                      {label}
                    </Text>
                    <Text variant="label" weight={700}>
                      {value}
                    </Text>
                  </Card>
                ))}
              </View>
              <SegmentedControl<VendorTab>
                accessibilityLabel={t('partner.vendor.title')}
                value={tab}
                onChange={setTab}
                options={(['new', 'process', 'ready'] as const).map((key) => ({
                  value: key,
                  label: t(`partner.vendor.tab.${key}`, { count: count(key) }),
                }))}
              />
              {list.length ? (
                list.map((order) => <OrderCard key={order.id} order={order} />)
              ) : (
                <Card style={styles.empty}>
                  <Tile
                    icon="check"
                    size={52}
                    background={colors['tint-1']}
                    color={colors.primary}
                  />
                  <Text variant="label" weight={700}>
                    {t('partner.vendor.clearTitle')}
                  </Text>
                  <Text variant="caption" tone="muted">
                    {t('partner.vendor.clearBody')}
                  </Text>
                </Card>
              )}
            </>
          );
        }}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 12, gap: 0 },
  order: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  due: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  notes: { flexShrink: 1 },
  empty: { alignItems: 'center', padding: 28, gap: 6 },
});
