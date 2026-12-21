import { useAdminInsights } from '@dhulai/api-client';
import type { AdminInsights, InsightsRange } from '@dhulai/contracts';
import {
  BarChart,
  Card,
  DonutChart,
  FunnelChart,
  HBarChart,
  LineChart,
  SegmentedControl,
  StatusPill,
  Text,
  useTheme,
} from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Legend } from '@/components/legend';
import { ListCard } from '@/components/list-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { useFormat } from '@/lib/format';

const MIX_COLORS = {
  laundry: '#315CF5',
  dry_cleaning: '#7DD3FC',
  ironing: '#A5B4FC',
  express: '#F59E0B',
} as const;
const HOURS = ['8a', '', '10', '', '12', '', '2p', '', '4', '', '6', '8'] as const;

const signed = (value: number, unit = '') => `${value >= 0 ? '+' : '–'}${Math.abs(value)}${unit}`;

function Body({ data }: { data: AdminInsights }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const opens = data.funnel[0]?.count ?? 1;
  const mix = data.serviceMix.map((s) => ({
    value: s.percent,
    color: MIX_COLORS[s.key],
    label: t(`admin.insights.mix.${s.key}`),
  }));
  const k = data.kpis;
  const kpis = [
    [t('admin.insights.repeat'), `${k.repeatPercent}%`, signed(k.repeatDelta, ' pts')],
    [
      t('admin.insights.aov'),
      f.money(k.avgOrderValue),
      `${k.avgOrderValueDelta >= 0 ? '+' : '–'}${f.money(Math.abs(k.avgOrderValueDelta))}`,
    ],
    [t('admin.insights.turnaround'), `${k.turnaroundHours} h`, signed(k.turnaroundDelta, ' h')],
    [t('admin.insights.rating'), k.rating.toFixed(1), signed(k.ratingDelta)],
  ] as const;
  return (
    <>
      <Card style={styles.gap8}>
        <View style={styles.row}>
          <View>
            <Text variant="caption" tone="muted">
              {t('admin.insights.revenue')}
            </Text>
            <Text style={styles.big}>{f.compactMoney(data.revenue)}</Text>
          </View>
          <StatusPill
            tone={data.revenueChangePercent >= 0 ? 'success' : 'danger'}
            label={f.percentChange(data.revenueChangePercent)}
          />
        </View>
        <LineChart
          values={data.revenueSeries}
          height={120}
          accessibilityLabel={t('admin.insights.revenue')}
          playKey={data.range}
        />
      </Card>
      <Card style={styles.gap8}>
        <View style={styles.row}>
          <Text variant="label" weight={700} style={styles.h3}>
            {t('admin.insights.byHour')}
          </Text>
          <Text variant="caption" tone="muted">
            {t('admin.insights.peak', { hours: data.peakHours })}
          </Text>
        </View>
        <BarChart
          values={data.ordersByHour}
          labels={HOURS}
          highlight={10}
          height={110}
          accessibilityLabel={t('admin.insights.byHour')}
          playKey={data.range}
        />
      </Card>
      <Card style={styles.donut}>
        <DonutChart
          segments={mix}
          size={120}
          thickness={16}
          accessibilityLabel={t('admin.insights.mixTitle')}
          playKey={data.range}
          center={
            <View style={styles.centre}>
              <Text weight={700} style={styles.h18}>
                {data.totalOrders.toLocaleString('en-US')}
              </Text>
              <Text variant="caption" tone="muted">
                {t('admin.insights.orders')}
              </Text>
            </View>
          }
        />
        <Legend
          items={mix.map((m) => ({ color: m.color, label: m.label, value: `${m.value}%` }))}
        />
      </Card>
      <Card style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.insights.areas')}
        </Text>
        <HBarChart
          playKey={data.range}
          rows={data.topAreas.map((a) => ({
            label: a.area,
            percent: a.percent,
            value: f.compactMoney(a.revenue),
          }))}
        />
      </Card>
      <Card style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.insights.conversion')}
        </Text>
        <FunnelChart
          playKey={data.range}
          steps={data.funnel.map((s) => ({
            label: t(`admin.insights.funnel.${s.step}`),
            percent: Math.round((s.count / opens) * 100),
            value: s.count.toLocaleString('en-US'),
          }))}
        />
      </Card>
      <ListCard>
        {kpis.map(([label, value, delta]) => (
          <View key={label} style={styles.kpi}>
            <Text variant="caption" style={styles.flex}>
              {label}
            </Text>
            <Text weight={700}>{value}</Text>
            <Text variant="caption" tone={colors['success-fg']} style={styles.delta}>
              {delta}
            </Text>
          </View>
        ))}
      </ListCard>
    </>
  );
}

/** Insights (prototype `a-insights`): revenue, orders by hour, mix, areas, funnel, KPIs. */
export function InsightsScreen() {
  const t = useTranslations();
  const [range, setRange] = useState<InsightsRange>('7');
  const insights = useAdminInsights(range);
  return (
    <Screen title={t('admin.insights.title')}>
      <SegmentedControl<InsightsRange>
        accessibilityLabel={t('admin.insights.title')}
        value={range}
        onChange={setRange}
        options={[
          { value: '7', label: t('admin.insights.days', { count: 7 }) },
          { value: '30', label: t('admin.insights.days', { count: 30 }) },
        ]}
      />
      <QueryState query={insights} rows={4}>
        {(data) => <Body data={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  big: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  h3: { fontSize: 15 },
  h18: { fontSize: 18 },
  donut: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  centre: { alignItems: 'center' },
  kpi: { flexDirection: 'row', alignItems: 'center', height: 52, gap: 8 },
  delta: { width: 64, textAlign: 'right' },
  flex: { flex: 1 },
});
