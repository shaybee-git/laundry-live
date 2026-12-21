import {
  useAddresses,
  useBasket,
  useCatalog,
  useSetLineQuantity,
  useUpdateBasket,
} from '@dhulai/api-client';
import type { Basket, CareChip } from '@dhulai/contracts';
import {
  Button,
  Chip,
  CountUp,
  EmptyState,
  Icon,
  IconButton,
  Text,
  Towels,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { useSession } from '@/lib/session';
import { BasketLines } from '../components/basket-lines';
import { OffersSheet } from '../components/offers-sheet';

const CARE: readonly {
  chip: CareChip;
  key: 'careFragranceFree' | 'careHang' | 'careStarch' | 'careEco';
}[] = [
  { chip: 'fragrance_free', key: 'careFragranceFree' },
  { chip: 'hang_shirts', key: 'careHang' },
  { chip: 'light_starch', key: 'careStarch' },
  { chip: 'eco_wash', key: 'careEco' },
];

function Row({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <View style={styles.sum}>
      <Text variant="caption" tone="muted">
        {label}
      </Text>
      <Text variant="caption" weight={tone ? 700 : 400} tone={tone} tabular>
        {value}
      </Text>
    </View>
  );
}

function Summary({ basket }: { basket: Basket }) {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const { totals } = basket;
  return (
    <View style={styles.summary}>
      <Row
        label={t('basketScreen.subtotal', { count: totals.pieces })}
        value={f.money(totals.subtotal)}
      />
      <Row
        label={t('basketScreen.pickupDelivery')}
        value={totals.deliveryFee ? f.money(totals.deliveryFee) : t('basketScreen.free')}
        tone={totals.deliveryFee ? undefined : colors['success-fg']}
      />
      {totals.expressFee ? (
        <Row label={t('basketScreen.express')} value={f.money(totals.expressFee)} />
      ) : null}
      {totals.discount && basket.promoCode ? (
        <Row
          label={t('basketScreen.promo', { code: basket.promoCode })}
          value={`– ${f.money(totals.discount)}`}
          tone={colors['success-fg']}
        />
      ) : null}
    </View>
  );
}

/** Your basket (prototype `basket`): lines, promo, slot, address, care and the server's totals. */
export function BasketScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const session = useSession();
  const basket = useBasket({ pollWhileQuoting: true });
  const catalog = useCatalog();
  const addresses = useAddresses();
  const update = useUpdateBasket();
  const setLine = useSetLineQuantity();
  const [offers, setOffers] = useState(false);

  const data = basket.data;
  const address = addresses.data?.find((a) => a.id === data?.addressId);

  const clear = () => {
    for (const line of data?.lines ?? []) setLine.mutate({ lineId: line.id, quantity: 0 });
    toast.show(t('basketScreen.cleared'));
  };

  const toggleCare = (chip: CareChip) => {
    if (!data) return;
    const care = data.care.includes(chip)
      ? data.care.filter((c) => c !== chip)
      : [...data.care, chip];
    update.mutate({ care });
  };

  const empty = data && data.lines.length === 0;
  // The total before credit, as the prototype shows it; credit is applied on the payment screen.
  const shownTotal = data ? data.totals.total + data.totals.credit : 0;

  const footer =
    data && !empty ? (
      <ScreenFooter>
        <View style={styles.totalRow}>
          <Text weight={600} tone="muted">
            {t('basketScreen.total')}
          </Text>
          <CountUp
            value={shownTotal}
            format={f.countingMoney}
            weight={700}
            style={styles.total}
            tabular
          />
        </View>
        {data.awaitingQuote ? (
          <Text variant="caption" tone="muted" align="center">
            {t('basketScreen.awaitingQuote')}
          </Text>
        ) : null}
        <Button
          title={t('basketScreen.continue')}
          trailingIcon="chev"
          fullWidth
          disabled={data.awaitingQuote}
          onPress={() => {
            // A slot and an address are needed before paying; send the customer to the missing one.
            if (!session.signedIn) router.push(ROUTES.signIn);
            else if (!data.pickup) router.push(ROUTES.slots);
            else if (!data.addressId) router.push(ROUTES.address);
            else router.push(ROUTES.payment);
          }}
          testID="continue-to-payment"
        />
      </ScreenFooter>
    ) : undefined;

  return (
    <Screen
      title={t('basketScreen.heading')}
      barTitle={t('basketScreen.title')}
      trailing={
        data && !empty ? (
          <IconButton
            icon="del"
            accessibilityLabel={t('basketScreen.clear')}
            onPress={() => toast.show(t('basketScreen.clearHint'))}
            onLongPress={clear}
          />
        ) : undefined
      }
      footer={footer}
    >
      {!data ? (
        <LoadingBlocks rows={4} />
      ) : empty ? (
        <EmptyState
          art={<Towels width={160} />}
          title={t('basketScreen.empty')}
          body={t('basketScreen.emptyBody')}
          actionLabel={t('basketScreen.browse')}
          onAction={() => router.push(ROUTES.service('laundry'))}
        />
      ) : (
        <>
          <BasketLines lines={data.lines} catalog={catalog.data} />
          <PressableCard
            onPress={() => setOffers(true)}
            style={[styles.card, data.promoCode ? { backgroundColor: colors['success-bg'] } : null]}
          >
            <Icon name="tag" color={colors['success-fg']} />
            <View style={styles.flex}>
              <Text weight={700}>
                {data.promoCode
                  ? t('basketScreen.promoApplied', { code: data.promoCode })
                  : t('basketScreen.promoAdd')}
              </Text>
              <Text variant="caption" tone={colors['success-fg']}>
                {data.promoCode
                  ? t('basketScreen.promoSave', { amount: f.money(data.totals.discount) })
                  : t('basketScreen.promoSee')}
              </Text>
            </View>
            <Text variant="caption" weight={700} tone={colors.primary}>
              {data.promoCode ? t('basketScreen.change') : t('basketScreen.view')}
            </Text>
          </PressableCard>
          <PressableCard onPress={() => router.push(ROUTES.slots)} style={styles.card}>
            <Icon name="cal" color={colors.primary} />
            <View style={styles.flex}>
              <Text weight={700}>
                {data.pickup
                  ? t('basketScreen.pickup', { when: f.dayWindow(data.pickup) })
                  : t('basketScreen.pickupNone')}
              </Text>
              {data.delivery ? (
                <Text variant="caption" tone="muted">
                  {t(data.express ? 'basketScreen.deliveryExpress' : 'basketScreen.delivery', {
                    when: f.dayMonth(data.delivery.start),
                  })}
                </Text>
              ) : null}
            </View>
            <Icon name="chev" size="s" />
          </PressableCard>
          <PressableCard onPress={() => router.push(ROUTES.address)} style={styles.card}>
            <Icon name="pin" color={colors.primary} />
            <View style={styles.flex}>
              <Text weight={700}>{address?.label ?? t('basketScreen.addressNone')}</Text>
              {address ? (
                <Text variant="caption" tone="muted" numberOfLines={1}>
                  {[
                    address.street.includes(address.house) ? '' : address.house,
                    address.street,
                    address.area,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </Text>
              ) : null}
            </View>
            <Icon name="chev" size="s" />
          </PressableCard>
          <View style={styles.care}>
            <Text variant="label" style={styles.f15}>
              {t('basketScreen.care')}
            </Text>
            <View style={styles.chips}>
              {CARE.map((c) => (
                <Chip
                  key={c.chip}
                  label={t(`basketScreen.${c.key}`)}
                  selected={data.care.includes(c.chip)}
                  onPress={() => toggleCare(c.chip)}
                />
              ))}
            </View>
          </View>
          <Summary basket={data} />
        </>
      )}
      <OffersSheet
        visible={offers}
        applied={data?.promoCode ?? null}
        onClose={() => setOffers(false)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  care: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  summary: { gap: 8, paddingHorizontal: 4 },
  sum: { flexDirection: 'row', justifyContent: 'space-between' },
  totalRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  total: { fontSize: 26, lineHeight: 32 },
});
