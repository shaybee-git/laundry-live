'use client';

import { useBasket, useCatalog, useSetLineQuantity, useUpdateBasket } from '@dhulai/api-client';
import type { CareChip } from '@dhulai/contracts';
import { Button, Chip, EmptyState, Icon, Text, Towels, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { useSessionId } from '@/lib/session';
import { useFormat } from '@/lib/use-format';
import { BasketLines } from '../components/basket-lines';
import { BasketTotals } from '../components/basket-totals';
import { OffersSheet } from '../components/offers-sheet';
import { PageTitle } from '../components/page-title';
import { LoadingBlocks } from '../components/query-state';

const CARE: readonly {
  chip: CareChip;
  key: 'careFragranceFree' | 'careHang' | 'careStarch' | 'careEco';
}[] = [
  { chip: 'fragrance_free', key: 'careFragranceFree' },
  { chip: 'hang_shirts', key: 'careHang' },
  { chip: 'light_starch', key: 'careStarch' },
  { chip: 'eco_wash', key: 'careEco' },
];

/** Your basket (prototype `basket`): lines, quotes, promo, care and the server's totals. */
export function BasketScreen() {
  const t = useTranslations('basketScreen');
  const f = useFormat();
  const toast = useToast();
  const router = useRouter();
  const signedIn = useSessionId('customer') !== null;
  const basket = useBasket({ pollWhileQuoting: true });
  const catalog = useCatalog();
  const update = useUpdateBasket();
  const setLine = useSetLineQuantity();
  const [offers, setOffers] = useState(false);
  const data = basket.data;

  const clear = () => {
    for (const line of data?.lines ?? []) setLine.mutate({ lineId: line.id, quantity: 0 });
    toast.show(t('cleared'));
  };
  const toggleCare = (chip: CareChip) => {
    if (!data) return;
    update.mutate({
      care: data.care.includes(chip) ? data.care.filter((c) => c !== chip) : [...data.care, chip],
    });
  };
  const next = () =>
    router.push(
      signedIn ? ROUTES.checkout : `${ROUTES.signIn}?next=${encodeURIComponent(ROUTES.checkout)}`,
    );

  if (!data) return <LoadingBlocks rows={4} />;
  if (data.lines.length === 0) {
    return (
      <EmptyState
        art={<Towels width={160} />}
        title={t('empty')}
        body={t('emptyBody')}
        actionLabel={t('browse')}
        onAction={() => router.push(ROUTES.app)}
      />
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="flex min-w-0 flex-col gap-5">
        <PageTitle
          trailing={<Button title={t('clear')} icon="del" variant="ghost" small onPress={clear} />}
        >
          {t('heading')}
        </PageTitle>
        <BasketLines lines={data.lines} catalog={catalog.data} />
        <button
          type="button"
          onClick={() => setOffers(true)}
          className={`flex min-h-16 items-center gap-3 rounded-[24px] border border-rim p-4 text-start ${data.promoCode ? 'bg-success-bg' : 'bg-card'}`}
        >
          <span className="text-success-fg">
            <Icon name="tag" />
          </span>
          <span className="flex flex-1 flex-col">
            <Text weight={700}>
              {data.promoCode ? t('promoApplied', { code: data.promoCode }) : t('promoAdd')}
            </Text>
            <span className="text-caption text-success-fg">
              {data.promoCode
                ? t('promoSave', { amount: f.money(data.totals.discount) })
                : t('promoSee')}
            </span>
          </span>
          <span className="text-caption font-bold text-primary">
            {data.promoCode ? t('change') : t('view')}
          </span>
        </button>
        <section aria-labelledby="care-title" className="flex flex-col gap-3">
          <Text variant="label" as="h2" id="care-title">
            {t('care')}
          </Text>
          <div className="flex flex-wrap gap-2">
            {CARE.map(({ chip, key }) => (
              <Chip
                key={chip}
                label={t(key)}
                selected={data.care.includes(chip)}
                onPress={() => toggleCare(chip)}
              />
            ))}
          </div>
        </section>
      </div>
      <aside className="glass-card flex flex-col gap-4 self-start rounded-[28px] border border-rim bg-card p-5 lg:sticky lg:top-24">
        <BasketTotals basket={data} />
        {data.awaitingQuote ? (
          <Text variant="caption" tone="muted" align="center">
            {t('awaitingQuote')}
          </Text>
        ) : null}
        <Button
          title={t('continue')}
          trailingIcon="chev"
          fullWidth
          disabled={data.awaitingQuote}
          onPress={next}
          testID="continue-to-checkout"
        />
      </aside>
      <OffersSheet visible={offers} applied={data.promoCode} onClose={() => setOffers(false)} />
    </div>
  );
}
