import { useSetAutoTopUp, useTopUp, useWallet } from '@dhulai/api-client';
import type { LedgerEntry } from '@dhulai/contracts';
import {
  BrandMark,
  Button,
  Card,
  Chip,
  CountUp,
  Text,
  Toggle,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { formatKarachiTime } from '@dhulai/utils';
import { Fragment, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { useFormat } from '@/lib/format';

const LEDGER_ICON = {
  order: 'bag',
  top_up: 'plus',
  referral: 'gift',
  cashback: 'sparkle',
  refund: 'route',
} as const;

function Pill({ label }: { label: string }) {
  return (
    <View style={styles.pill}>
      <Text variant="caption" weight={600} tone="#FFFFFF">
        {label}
      </Text>
    </View>
  );
}

function Entry({ entry }: { entry: LedgerEntry }) {
  const f = useFormat();
  const { colors } = useTheme();
  const credit = entry.amount > 0;
  const ink = credit ? colors['success-fg'] : colors.ink;
  return (
    <View style={styles.entry}>
      <Tile
        icon={LEDGER_ICON[entry.kind]}
        size={38}
        radius={12}
        iconSize="s"
        background={credit ? colors['success-bg'] : colors.soft}
        color={ink}
      />
      <View style={styles.flex}>
        <Text weight={600}>{entry.title}</Text>
        <Text variant="caption" tone="muted">
          {`${f.dayMonth(entry.at)}, ${formatKarachiTime(new Date(entry.at))}`}
        </Text>
      </View>
      <Text weight={700} tone={ink} tabular>
        {`${credit ? '+' : '–'} ${f.money(Math.abs(entry.amount))}`}
      </Text>
    </View>
  );
}

/** Dhulai Wallet (prototype `wallet`): balance, one-tap top-up, auto top-up and activity. */
export function WalletScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const wallet = useWallet();
  const topUp = useTopUp();
  const setAuto = useSetAutoTopUp();
  const [amount, setAmount] = useState<number | null>(null);
  const w = wallet.data;
  const chosen = amount ?? w?.topUpAmounts[1] ?? w?.topUpAmounts[0] ?? 0;

  const add = () =>
    w?.topUpMethod &&
    topUp.mutate(
      { amount: chosen, paymentMethodId: w.topUpMethod.id },
      { onSuccess: () => toast.show(t('walletScreen.added', { amount: f.money(chosen) })) },
    );

  return (
    <Screen
      title={t('walletScreen.title')}
      footer={
        w ? (
          <ScreenFooter>
            <Button
              title={
                topUp.isPending
                  ? t('walletScreen.adding')
                  : w.topUpMethod
                    ? t('walletScreen.add', {
                        amount: f.money(chosen),
                        method: w.topUpMethod.label,
                      })
                    : t('walletScreen.noCard')
              }
              fullWidth
              disabled={!w.topUpMethod}
              loading={topUp.isPending}
              onPress={add}
            />
          </ScreenFooter>
        ) : undefined
      }
    >
      <QueryState query={wallet} rows={3}>
        {(data) => (
          <>
            <View style={styles.card}>
              <View style={styles.glow} />
              <View style={styles.between}>
                <View style={styles.row8}>
                  <BrandMark width={30} color="#FFFFFF" background="#2448D8" />
                  <Text variant="caption" weight={600} tone="#C7D6FF">
                    {t('walletScreen.name')}
                  </Text>
                </View>
                <Pill label={t('walletScreen.active')} />
              </View>
              <View style={styles.balance}>
                <Text variant="caption" tone="#C7D6FF">
                  {t('walletScreen.balance')}
                </Text>
                <CountUp
                  value={data.balance}
                  format={f.countingMoney}
                  weight={700}
                  tone="#FFFFFF"
                  style={styles.amount}
                  tabular
                />
              </View>
              <View style={styles.row8}>
                {data.referralCredit ? (
                  <Pill
                    label={t('walletScreen.referral', { amount: f.money(data.referralCredit) })}
                  />
                ) : null}
                <Pill label={t('walletScreen.cashback', { percent: data.cashbackPercent })} />
              </View>
            </View>
            <View style={styles.section}>
              <Text variant="label" style={styles.f15}>
                {t('walletScreen.topUp')}
              </Text>
              <View style={styles.row8}>
                {data.topUpAmounts.map((a) => (
                  <View key={a} style={styles.flex}>
                    <Chip
                      label={(a / 100).toLocaleString('en-PK')}
                      selected={a === chosen}
                      onPress={() => setAmount(a)}
                    />
                  </View>
                ))}
              </View>
            </View>
            <Card style={styles.autoRow}>
              <Tile
                icon="bolt"
                size={42}
                iconSize="s"
                background={colors['tint-1']}
                color={colors.primary}
              />
              <View style={styles.flex}>
                <Text weight={700}>{t('walletScreen.auto')}</Text>
                <Text variant="caption" tone="muted">
                  {t('walletScreen.autoBody', {
                    amount: f.money(data.autoTopUp.amount),
                    below: f.money(data.autoTopUp.below),
                  })}
                </Text>
              </View>
              <Toggle
                accessibilityLabel={t('walletScreen.auto')}
                value={data.autoTopUp.enabled}
                disabled={setAuto.isPending}
                onChange={(enabled) => setAuto.mutate(enabled)}
              />
            </Card>
            <Text variant="label" style={styles.f15}>
              {t('walletScreen.activity')}
            </Text>
            <Card style={styles.ledger}>
              {data.ledger.map((entry, i) => (
                <Fragment key={entry.id}>
                  {i > 0 ? <View style={[styles.hr, { backgroundColor: colors.rim }]} /> : null}
                  <Entry entry={entry} />
                </Fragment>
              ))}
            </Card>
          </>
        )}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  row8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  card: {
    borderRadius: 30,
    padding: 22,
    overflow: 'hidden',
    gap: 18,
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #13204A)',
  },
  glow: {
    position: 'absolute',
    right: -60,
    top: -70,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(157,184,255,0.25)',
  },
  balance: { marginTop: 4 },
  amount: { fontSize: 42, lineHeight: 46, letterSpacing: -0.8 },
  pill: {
    height: 26,
    borderRadius: 999,
    paddingHorizontal: 10,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  section: { gap: 8 },
  autoRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  ledger: { paddingVertical: 4, paddingHorizontal: 16 },
  entry: { height: 62, flexDirection: 'row', alignItems: 'center', gap: 12 },
  hr: { height: 1 },
});
