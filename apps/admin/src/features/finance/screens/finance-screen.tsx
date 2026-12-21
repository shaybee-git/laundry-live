import { useAdminFinance, useMarkCashDeposited } from '@dhulai/api-client';
import type { AdminFinance } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import {
  Avatar,
  Button,
  Card,
  DonutChart,
  Icon,
  LineChart,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { HeaderActions } from '@/components/header-actions';
import { Legend } from '@/components/legend';
import { ListCard } from '@/components/list-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { useFormat } from '@/lib/format';

const METHOD_COLORS = {
  card: '#315CF5',
  wallet: '#7DD3FC',
  mobile_wallet: '#A5B4FC',
  cod: '#F59E0B',
} as const;

function Body({ data }: { data: AdminFinance }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const deposit = useMarkCashDeposited();
  const due = data.riders.filter((r) => !r.deposited).length;
  const methods = data.byMethod.map((m) => ({
    value: m.percent,
    color: METHOD_COLORS[m.key],
    label: t(`admin.finance.method.${m.key}`),
    amount: m.amount,
  }));
  const dues: readonly (readonly [IconName, string, string, string])[] = [
    [
      'store',
      t('admin.finance.partnerPayouts'),
      f.money(data.dues.partnerPayouts),
      data.dues.payoutDay,
    ],
    [
      'bike',
      t('admin.finance.riderEarnings'),
      f.money(data.dues.riderEarnings),
      data.dues.payoutDay,
    ],
    [
      'wallet',
      t('admin.finance.walletBalances'),
      f.money(data.dues.walletBalances),
      t('admin.finance.held'),
    ],
    [
      'del',
      t('admin.finance.refunds'),
      f.money(data.dues.refundsWeek),
      String(data.dues.refundsCount),
    ],
    [
      'card',
      t('admin.finance.cardFees'),
      f.money(data.dues.cardFees),
      `${data.dues.cardFeePercent}%`,
    ],
  ];

  const mark = (riderId: string, name: string) =>
    deposit.mutate(riderId, {
      onSuccess: () => toast.show(t('admin.finance.deposited', { name })),
      onError: () => toast.show(t('app.errorBody')),
    });

  return (
    <>
      <View style={styles.wallet}>
        <View style={styles.row}>
          <Text variant="caption" tone="#C7D6FF">
            {t('admin.finance.collected')}
          </Text>
          <View style={styles.badge}>
            <Text variant="caption" weight={600} tone="#FFFFFF">
              {f.percentChange(data.changePercent)}
            </Text>
          </View>
        </View>
        <Text style={styles.big} tone="#FFFFFF">
          {f.money(data.collectedToday)}
        </Text>
        <View style={styles.minis}>
          {[
            [t('admin.finance.net'), f.money(data.netRevenue)],
            [t('admin.finance.cashHeld'), f.money(data.cashHeld)],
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
      <Card style={styles.donut}>
        <DonutChart
          segments={methods}
          size={116}
          thickness={16}
          accessibilityLabel={t('admin.finance.byMethod')}
          center={
            <Text variant="caption" weight={700}>
              {t('admin.finance.byMethod')}
            </Text>
          }
        />
        <Legend
          items={methods.map((m) => ({
            color: m.color,
            label: m.label,
            value: f.compactMoney(m.amount),
          }))}
        />
      </Card>
      <View style={styles.row}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.finance.cashWithRiders')}
        </Text>
        <Text variant="caption" tone="muted">
          {t('admin.finance.toDeposit', { count: due })}
        </Text>
      </View>
      {data.riders.map((rider) => (
        <Card key={rider.riderId} style={styles.rider}>
          <Avatar name={rider.name} size={40} />
          <View style={styles.flex}>
            <Text weight={700}>{rider.name}</Text>
            <Text variant="caption" tone="muted">
              {f.money(rider.cash)} ·{' '}
              {t(rider.deposited ? 'admin.finance.atHub' : 'admin.finance.today')}
            </Text>
          </View>
          {rider.deposited ? (
            <StatusPill tone="success" label={t('admin.finance.depositedPill')} />
          ) : (
            <Button
              title={t('admin.finance.mark')}
              small
              loading={deposit.isPending && deposit.variables === rider.riderId}
              onPress={() => mark(rider.riderId, rider.name.split(' ')[0] ?? rider.name)}
              testID={`deposit-${rider.name}`}
            />
          )}
        </Card>
      ))}
      <Card style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.finance.inOut')}
        </Text>
        <LineChart
          values={data.moneyIn}
          compare={data.moneyOut}
          height={110}
          accessibilityLabel={t('admin.finance.inOut')}
        />
        <View style={styles.keys}>
          <View style={styles.key}>
            <View style={[styles.swatch, { backgroundColor: '#315CF5' }]} />
            <Text variant="caption">{t('admin.finance.in')}</Text>
          </View>
          <View style={styles.key}>
            <View style={[styles.swatch, { backgroundColor: '#F59E0B' }]} />
            <Text variant="caption">{t('admin.finance.out')}</Text>
          </View>
        </View>
      </Card>
      <ListCard>
        {dues.map(([icon, label, value, note]) => (
          <View key={label} style={styles.line}>
            <Icon name={icon} size="s" color={colors.primary} />
            <Text variant="caption" style={styles.flex}>
              {label}
            </Text>
            <Text weight={700}>{value}</Text>
            <Text variant="caption" tone="muted" style={styles.note}>
              {note}
            </Text>
          </View>
        ))}
      </ListCard>
    </>
  );
}

/** Finance and cash (prototype `a-money`): collected today, methods, rider cash, dues. */
export function FinanceScreen() {
  const t = useTranslations();
  const finance = useAdminFinance();
  return (
    <Screen back={false} title={t('admin.tabs.finance')} trailing={<HeaderActions />}>
      <QueryState query={finance} rows={4}>
        {(data) => <Body data={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  wallet: {
    borderRadius: 30,
    padding: 22,
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #13204A)',
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  badge: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  big: { fontSize: 38, lineHeight: 44, fontWeight: '700', marginTop: 6 },
  minis: { flexDirection: 'row', gap: 8, marginTop: 14 },
  mini: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  donut: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  h3: { fontSize: 15 },
  rider: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  flex: { flex: 1 },
  gap8: { gap: 8 },
  keys: { flexDirection: 'row', gap: 16 },
  key: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  swatch: { width: 10, height: 3 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 10, height: 56 },
  note: { width: 40, textAlign: 'right' },
});
