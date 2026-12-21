import { useAdminDashboard, useAdminMe } from '@dhulai/api-client';
import type { AdminDashboard, AttentionKind } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import { Card, CountUp, Icon, StatusPill, Text, useTheme } from '@dhulai/ui';
import { formatKarachiDate, karachiParts } from '@dhulai/utils';
import { type Href, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { HeaderActions } from '@/components/header-actions';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES, ordersWith } from '@/constants/routes';
import { useFormat } from '@/lib/format';

const ATTENTION: Readonly<
  Record<AttentionKind, { icon: IconName; tone: 'warning' | 'danger' | 'info'; go: Href }>
> = {
  unassigned: { icon: 'box', tone: 'warning', go: ordersWith('unassigned') },
  late: { icon: 'clock', tone: 'danger', go: ordersWith('late') },
  payment_failed: { icon: 'card', tone: 'info', go: ordersWith('pickup') },
};

const PIPELINE = [
  ['pickup', '#C08A2B'],
  ['facility', '#315CF5'],
  ['ready', '#6E946B'],
  ['out', '#9DB8FF'],
] as const;

const greetingKey = (hour: number) =>
  hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : ('evening' as const);

function Body({ data }: { data: AdminDashboard }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const total = data.attention.reduce((sum, row) => sum + row.count, 0);
  return (
    <>
      <View style={styles.hero}>
        <View style={styles.row}>
          <View>
            <Text variant="caption" tone="#C7D6FF">
              {t('admin.today.revenue')}
            </Text>
            <CountUp
              style={styles.big}
              tone="#FFFFFF"
              value={data.revenueToday}
              format={f.countingMoney}
            />
          </View>
          <View style={styles.badge}>
            <Text variant="caption" weight={600} tone="#C7D6FF">
              {f.percentChange(data.revenueChangePercent)}
            </Text>
          </View>
        </View>
        <View style={styles.minis}>
          {[
            [t('admin.today.orders'), String(data.orders)],
            [t('admin.today.onTime'), `${data.onTimePercent}%`],
            [t('admin.today.riders'), `${data.ridersLive}/${data.ridersTotal}`],
          ].map(([label, value]) => (
            <View key={label} style={styles.mini}>
              <Text variant="caption" tone="#C7D6FF">
                {label}
              </Text>
              <Text variant="label" weight={700} tone="#FFFFFF">
                {value}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.row}>
        <Text variant="heading" weight={700}>
          {t('admin.today.attention')}
        </Text>
        <StatusPill tone={total ? 'danger' : 'success'} label={String(total)} />
      </View>
      {data.attention
        .filter((row) => row.count > 0)
        .map((row) => {
          const meta = ATTENTION[row.kind];
          return (
            <PressableCard key={row.kind} onPress={() => router.push(meta.go)} style={styles.alert}>
              <Tile
                icon={meta.icon}
                size={42}
                background={colors[`${meta.tone}-bg`]}
                color={colors[`${meta.tone}-fg`]}
                iconSize="s"
              />
              <View style={styles.flex}>
                <Text weight={700}>{t(`admin.today.alert.${row.kind}`, { count: row.count })}</Text>
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {t(`admin.today.alertDetail.${row.kind}`, { refs: row.refs.join(', ') })}
                </Text>
              </View>
              <Icon name="chev" size="s" color={colors.muted} />
            </PressableCard>
          );
        })}
      <Card style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.today.pipeline')}
        </Text>
        <View style={styles.bar}>
          {PIPELINE.map(([key, color]) => (
            <View
              key={key}
              style={{
                flex: Math.max(1, data.pipeline[key]),
                height: 12,
                borderRadius: 9,
                backgroundColor: color,
              }}
            />
          ))}
        </View>
        <View style={styles.row}>
          {PIPELINE.map(([key]) => (
            <Text key={key} variant="caption" tone="muted">
              {t(`admin.today.stage.${key}`, { count: data.pipeline[key] })}
            </Text>
          ))}
        </View>
      </Card>
      <PressableCard
        onPress={() => router.push(ROUTES.insights)}
        style={styles.alert}
        testID="open-insights"
      >
        <Tile
          icon="trend"
          size={42}
          background={colors['tint-1']}
          color={colors.primary}
          iconSize="s"
        />
        <Text weight={700} style={styles.flex}>
          {t('admin.insights.title')}
        </Text>
        <Icon name="chev" size="s" color={colors.muted} />
      </PressableCard>
    </>
  );
}

/** Operations at a glance (prototype `a-today`): revenue, alerts that jump to the fix, pipeline. */
export function TodayScreen() {
  const t = useTranslations();
  const me = useAdminMe();
  const dashboard = useAdminDashboard();
  const now = new Date();
  const name = me.data?.name.split(' ')[0] ?? '';
  return (
    <Screen
      back={false}
      title={t(`admin.today.greeting.${greetingKey(karachiParts(now).hour)}`, { name })}
      barTitle={t('admin.today.operations')}
      leading={
        <View>
          <Text variant="caption" tone="muted">
            {t('admin.today.dateCity', { date: formatKarachiDate(now) })}
          </Text>
          <Text variant="label" weight={700}>
            {t('admin.today.operations')}
          </Text>
        </View>
      }
      trailing={<HeaderActions account />}
    >
      <QueryState query={dashboard} rows={4}>
        {(data) => <Body data={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 30,
    padding: 20,
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #0E1A3D)',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  big: { fontSize: 34, lineHeight: 40, fontWeight: '700' },
  badge: {
    backgroundColor: 'rgba(157,184,255,0.2)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  minis: { flexDirection: 'row', gap: 8, marginTop: 14 },
  mini: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  alert: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  flex: { flex: 1 },
  gap8: { gap: 8 },
  h3: { fontSize: 15 },
  bar: { flexDirection: 'row', gap: 3 },
});
