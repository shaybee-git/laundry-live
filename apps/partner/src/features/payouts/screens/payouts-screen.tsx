import { useVendorPayouts } from '@dhulai/api-client';
import type { VendorPayouts } from '@dhulai/contracts';
import { BarChart, Card, Text, useTheme } from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { useFormat } from '@/lib/format';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as const;
const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
] as const;

function PayoutsBody({ data }: { data: VendorPayouts }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  // paidOn is a calendar date; read it at noon UTC so no time zone moves the day.
  const weekday = WEEKDAYS[new Date(`${data.paidOn}T12:00:00Z`).getUTCDay()] ?? '';
  const rows = [
    ...data.breakdown.map(
      (line) =>
        [
          t('partner.payouts.line', {
            service: t(`partner.service.${line.service}`),
            count: line.orders,
          }),
          f.money(line.amount),
        ] as const,
    ),
    [
      t('partner.payouts.fee', { percent: data.platformFeePercent }),
      `– ${f.money(data.platformFee)}`,
    ] as const,
  ];
  return (
    <>
      <View style={styles.wallet}>
        <Text variant="caption" tone="#C7D6FF">
          {t('partner.payouts.week', { count: data.weekOrders })}
        </Text>
        <Text style={styles.amount} tone="#FFFFFF">
          {f.money(data.weekTotal)}
        </Text>
        <Text variant="caption" tone="#C7D6FF">
          {t('partner.payouts.paid', { day: weekday, account: data.accountLabel })}
        </Text>
      </View>
      <Card style={styles.gap}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('partner.payouts.daily')}
        </Text>
        <BarChart
          values={data.daily}
          labels={DAYS}
          height={120}
          highlight={5}
          accessibilityLabel={t('partner.payouts.daily')}
        />
      </Card>
      <Card style={styles.list}>
        {rows.map(([label, amount], i) => (
          <View
            key={label}
            style={[
              styles.line,
              i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim },
            ]}
          >
            <Text variant="caption">{label}</Text>
            <Text weight={700}>{amount}</Text>
          </View>
        ))}
      </Card>
    </>
  );
}

/** Laundry partner payouts (prototype `v-pay`): this week, daily bars, per-service breakdown. */
export function PayoutsScreen() {
  const t = useTranslations();
  const payouts = useVendorPayouts();
  return (
    <Screen back={false} title={t('partner.tabs.payouts')}>
      <QueryState query={payouts} rows={3}>
        {(data) => <PayoutsBody data={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wallet: {
    borderRadius: 30,
    padding: 22,
    overflow: 'hidden',
    gap: 2,
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #13204A)',
  },
  amount: { fontSize: 40, lineHeight: 44, fontWeight: '700', marginTop: 6 },
  gap: { gap: 8 },
  h3: { fontSize: 15 },
  list: { paddingVertical: 4, paddingHorizontal: 16, gap: 0 },
  line: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 52 },
});
