'use client';

import {
  ApiError,
  useBasket,
  useCheckout,
  usePaymentMethods,
  useUpdateBasket,
  useWallet,
} from '@dhulai/api-client';
import { Button, EmptyState, Icon, Text, Toggle, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/use-format';
import { AddressPicker } from '../components/address-picker';
import { BasketTotals } from '../components/basket-totals';
import { MethodRow, WEB_METHODS } from '../components/method-row';
import { PageTitle } from '../components/page-title';
import { LoadingBlocks } from '../components/query-state';
import { SlotPicker } from '../components/slot-picker';

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  const t = useTranslations('web.shop');
  return (
    <section aria-labelledby={`step-${n}`} className="flex flex-col gap-4">
      <div className="flex flex-col">
        <span className="text-caption font-semibold text-primary">{t('step', { n })}</span>
        <h2 id={`step-${n}`} className="m-0 font-display text-heading text-ink">
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

/** Checkout on one page: slot, address, payment (prototype `schedule`, `address`, `payment`). */
export function CheckoutScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const router = useRouter();
  const basket = useBasket({ pollWhileQuoting: true });
  const methods = usePaymentMethods();
  const wallet = useWallet();
  const update = useUpdateBasket();
  const checkout = useCheckout();
  const [chosen, setChosen] = useState<string | null>(null);
  const data = basket.data;

  if (!data) return <LoadingBlocks rows={4} />;
  if (data.lines.length === 0) {
    return (
      <EmptyState
        title={t('basketScreen.empty')}
        body={t('basketScreen.emptyBody')}
        actionLabel={t('basketScreen.browse')}
        onAction={() => router.push(ROUTES.app)}
      />
    );
  }

  const list = (methods.data ?? []).filter(WEB_METHODS);
  const selected =
    list.find((m) => m.id === chosen) ?? list.find((m) => m.kind === 'card') ?? list[0];
  const detailOf = (id: string) => {
    const m = list.find((x) => x.id === id);
    if (m?.kind === 'wallet' && wallet.data)
      return t('payment.walletDetail', { balance: f.money(wallet.data.balance) });
    return m?.detail ?? '';
  };
  const missing = !data.pickup
    ? t('web.shop.needsSlot')
    : !data.addressId
      ? t('web.shop.needsAddress')
      : null;

  const pay = () => {
    if (!selected) return;
    if (missing) return toast.show(missing);
    if (selected.needsLinking) return toast.show(t('payment.linkFirst'));
    checkout.mutate(selected.id, {
      onSuccess: (order) => router.replace(`${ROUTES.order(order.id)}?placed=1`),
      onError: (e) =>
        toast.show(
          e instanceof ApiError && e.code === 'PAYMENT_DECLINED'
            ? t('payment.declined')
            : e instanceof ApiError && e.code === 'CONFLICT'
              ? t('payment.linkFirst')
              : t('app.errorBody'),
        ),
    });
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-8">
        <PageTitle>{t('web.shop.checkoutTitle')}</PageTitle>
        <Step n={1} title={t('web.shop.when')}>
          <SlotPicker />
        </Step>
        <Step n={2} title={t('web.shop.where')}>
          <AddressPicker />
        </Step>
        <Step n={3} title={t('web.shop.how')}>
          {data.availableCredit > 0 ? (
            <div className="flex items-center gap-3 rounded-[22px] bg-[linear-gradient(150deg,#3D6BFF,#13204A)] p-4 text-white">
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/12 text-[#9DB8FF]">
                <Icon name="gift" />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-bold">{t('payment.useCredit')}</span>
                <span className="text-caption text-[#C7D6FF]">
                  {t('payment.creditBody', { amount: f.money(data.availableCredit) })}
                </span>
              </span>
              <Toggle
                accessibilityLabel={t('payment.useCredit')}
                value={data.useCredit}
                onChange={(useCredit) => update.mutate({ useCredit })}
              />
            </div>
          ) : null}
          <div role="radiogroup" aria-label={t('web.shop.how')} className="flex flex-col gap-2">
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
              <LoadingBlocks rows={4} height={74} />
            )}
          </div>
          <Text variant="caption" tone="muted">
            {t('web.shop.cardOnApp')}
          </Text>
        </Step>
      </div>
      <aside className="glass-card flex flex-col gap-4 self-start rounded-[28px] border border-rim bg-card p-5 lg:sticky lg:top-24">
        <BasketTotals basket={data} withCredit />
        {missing ? (
          <Text variant="caption" tone="muted">
            {missing}
          </Text>
        ) : null}
        <Button
          title={
            checkout.isPending
              ? t('payment.processing')
              : selected?.kind === 'cod'
                ? t('payment.placeOrder')
                : t('payment.pay', { amount: f.money(data.totals.total) })
          }
          fullWidth
          loading={checkout.isPending}
          disabled={!selected || data.awaitingQuote || missing !== null}
          onPress={pay}
          testID="pay"
        />
        <span className="flex items-center justify-center gap-1.5 text-caption text-muted">
          <Icon name="lock" size="s" />
          {t('payment.secured')}
        </span>
      </aside>
    </div>
  );
}
