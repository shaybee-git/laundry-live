import { useRiderEarnings } from '@dhulai/api-client';
import type { EarningsRange, RiderEarnings } from '@dhulai/contracts';
import { BarChart, Card, CountUp, Icon, SegmentedControl, Text, useTheme } from '@dhulai/ui';
import { formatKarachiDate, karachiParts } from '@dhulai/utils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { RIDER_COLORS } from '@/constants/colors';
import { formatHour, useFormat } from '@/lib/format';

const DAY_MS = 86_400_000;
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "8 – 14 Dec" (or "29 Dec – 4 Jan" across months). */
function weekLabel(periodStart: string): string {
  const a = karachiParts(new Date(periodStart));
  const b = karachiParts(new Date(new Date(periodStart).getTime() + 6 * DAY_MS));
  return a.month === b.month
    ? `${a.day} – ${b.day} ${MONTHS[b.month - 1]}`
    : `${a.day} ${MONTHS[a.month - 1]} – ${b.day} ${MONTHS[b.month - 1]}`;
}

function EarningsBody({ data }: { data: RiderEarnings }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors, scheme } = useTheme();
  const accent = scheme === 'dark' ? RIDER_COLORS.periwinkle : colors.primary;
  const period =
    data.range === 'today'
      ? formatKarachiDate(new Date(data.periodStart))
      : weekLabel(data.periodStart);
  const hour = Number(data.depositBy.slice(0, 2));
  const rows = [
    [t('partner.earnings.taskPay'), data.breakdown.taskPay],
    [t('partner.earnings.peak'), data.breakdown.peakBonus],
    [t('partner.earnings.tips'), data.breakdown.tips],
  ] as const;
  return (
    <>
      <View style={styles.gap4}>
        <Text variant="caption" tone="muted">
          {t('partner.earnings.period', { period, count: data.tasks })}
        </Text>
        <CountUp
          variant="display"
          value={data.total}
          format={f.countingMoney}
          testID="earnings-total"
        />
        <View style={styles.trend}>
          <Icon name="trend" size="s" color={accent} />
          <Text variant="caption" weight={600} tone={accent}>
            {t(data.changePercent >= 0 ? 'partner.earnings.up' : 'partner.earnings.down', {
              percent: Math.abs(data.changePercent),
            })}
          </Text>
        </View>
      </View>
      <BarChart
        values={data.week}
        highlight={data.todayIndex}
        labels={DAYS}
        height={160}
        accessibilityLabel={t('partner.earnings.chart')}
        playKey={data.range}
      />
      <Card style={styles.list}>
        {rows.map(([label, amount], i) => (
          <View
            key={label}
            style={[
              styles.line,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim },
            ]}
          >
            <Text>{label}</Text>
            <Text weight={700}>{f.money(amount)}</Text>
          </View>
        ))}
      </Card>
      {data.cashToDeposit > 0 ? (
        <View style={styles.cash}>
          <Icon name="cash" color={RIDER_COLORS.navy} />
          <View style={styles.flex}>
            <Text weight={700} tone={RIDER_COLORS.navy}>
              {t('partner.earnings.deposit', { amount: f.money(data.cashToDeposit) })}
            </Text>
            <Text variant="caption" tone={RIDER_COLORS.navy}>
              {t('partner.earnings.depositAt', { hub: data.hub, time: formatHour(hour) })}
            </Text>
          </View>
        </View>
      ) : null}
    </>
  );
}

/** Rider earnings (prototype `r-earn`): today or this week, daily bars, cash to deposit. */
export function EarningsScreen() {
  const t = useTranslations();
  const [range, setRange] = useState<EarningsRange>('today');
  const earnings = useRiderEarnings(range);
  return (
    <Screen back={false} title={t('partner.tabs.earnings')}>
      <SegmentedControl<EarningsRange>
        accessibilityLabel={t('partner.tabs.earnings')}
        value={range}
        onChange={setRange}
        options={[
          { value: 'today', label: t('app.today') },
          { value: 'week', label: t('partner.earnings.week') },
        ]}
      />
      <QueryState query={earnings} rows={3}>
        {(data) => <EarningsBody data={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap4: { gap: 4 },
  trend: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  list: { paddingVertical: 4, paddingHorizontal: 16, gap: 0 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 52 },
  cash: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: RIDER_COLORS.gold,
  },
  flex: { flex: 1 },
});
