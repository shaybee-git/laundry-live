import { useBasket, usePaymentMethods, useUpdateBasket, useWallet } from '@dhulai/api-client';
import {
  Button,
  CountUp,
  Icon,
  PressableScale,
  Text,
  Toggle,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { MethodRow } from '../components/method-row';
import { usePlaceOrder } from '../hooks/use-place-order';

/** How would you like to pay? (prototype `payment`). Totals come from the server basket. */
export function PaymentScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const methods = usePaymentMethods();
  const basket = useBasket();
  const wallet = useWallet();
  const update = useUpdateBasket();
  const order = usePlaceOrder();
  const [chosen, setChosen] = useState<string | null>(null);

  // Each phone only offers its own wallet: Apple Pay on iOS, Google Pay on Android.
  const hidden = Platform.OS === 'ios' ? 'google_pay' : 'apple_pay';
  const list = (methods.data ?? []).filter((m) => m.kind !== hidden);
  const selected =
    list.find((m) => m.id === chosen) ?? list.find((m) => m.kind === 'card') ?? list[0];
  const totals = basket.data?.totals;
  const cod = selected?.kind === 'cod';

  const detailOf = (id: string) => {
    const m = list.find((x) => x.id === id);
    if (m?.kind === 'wallet' && wallet.data)
      return t('payment.walletDetail', { balance: f.money(wallet.data.balance) });
    return m?.detail ?? '';
  };

  const pay = () => {
    if (!selected) return;
    if (selected.needsLinking) {
      toast.show(t('payment.linkFirst'));
      return;
    }
    order.place(selected.id);
  };

  return (
    <Screen
      title={t('payment.heading')}
      barTitle={t('payment.title')}
      footer={
        <ScreenFooter>
          <View style={styles.totalRow}>
            <View>
              <Text variant="caption" tone="muted">
                {t('payment.totalPieces', { count: totals?.pieces ?? 0 })}
              </Text>
              <CountUp
                value={totals?.total ?? 0}
                format={f.countingMoney}
                weight={700}
                style={styles.total}
                tabular
              />
            </View>
            <View style={styles.secured}>
              <Icon name="lock" size="s" color={colors.muted} />
              <Text variant="caption" tone="muted">
                {t('payment.secured')}
              </Text>
            </View>
          </View>
          <Button
            title={
              order.pending
                ? t('payment.processing')
                : cod
                  ? t('payment.placeOrder')
                  : t('payment.pay', { amount: f.money(totals?.total ?? 0) })
            }
            fullWidth
            loading={order.pending}
            disabled={!selected || !totals || basket.data?.awaitingQuote}
            onPress={pay}
            testID="pay"
          />
        </ScreenFooter>
      }
    >
      {basket.data && basket.data.availableCredit > 0 ? (
        <View style={styles.credit}>
          <Tile icon="gift" background="rgba(255,255,255,0.12)" color="#9DB8FF" />
          <View style={styles.flex}>
            <Text weight={700} tone="#FFFFFF">
              {t('payment.useCredit')}
            </Text>
            <Text variant="caption" tone="#C7D6FF">
              {t('payment.creditBody', { amount: f.money(basket.data.availableCredit) })}
            </Text>
          </View>
          <Toggle
            accessibilityLabel={t('payment.useCredit')}
            value={basket.data.useCredit}
            onChange={(useCredit) => update.mutate({ useCredit })}
          />
        </View>
      ) : null}
      {methods.data ? (
        list.map((m) => (
          <MethodRow
            key={m.id}
            method={m}
            detail={detailOf(m.id)}
            selected={m.id === selected?.id}
            onPress={() => setChosen(m.id)}
          />
        ))
      ) : (
        <LoadingBlocks rows={5} height={74} />
      )}
      <PressableScale
        onPress={() => router.push(ROUTES.addCard)}
        accessibilityRole="button"
        accessibilityLabel={t('payment.addCard')}
        style={[styles.addCard, { borderColor: colors.rim }]}
      >
        <Icon name="plus" size="s" />
        <Text variant="label" style={styles.f15}>
          {t('payment.addCard')}
        </Text>
      </PressableScale>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  credit: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    padding: 16,
    backgroundImage: 'linear-gradient(135deg, #3D6BFF, #172554)',
  },
  addCard: {
    height: 56,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  total: { fontSize: 26, lineHeight: 32 },
  secured: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
