'use client';

import type { Basket } from '@dhulai/contracts';
import { Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useFormat } from '@/lib/use-format';

function Row({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-caption">
      <span className="text-muted">{label}</span>
      <span className={`tabular-nums ${good ? 'font-bold text-success-fg' : 'text-ink'}`}>
        {value}
      </span>
    </div>
  );
}

/** The server's totals for the basket. Nothing here is computed in the browser. */
export function BasketTotals({
  basket,
  withCredit = false,
}: {
  basket: Basket;
  withCredit?: boolean;
}) {
  const t = useTranslations('basketScreen');
  const f = useFormat();
  const { totals } = basket;
  // Before checkout the total is shown without credit, as the prototype does.
  const total = withCredit ? totals.total : totals.total + totals.credit;
  return (
    <div className="flex flex-col gap-2">
      <Row label={t('subtotal', { count: totals.pieces })} value={f.money(totals.subtotal)} />
      <Row
        label={t('pickupDelivery')}
        value={totals.deliveryFee ? f.money(totals.deliveryFee) : t('free')}
        good={!totals.deliveryFee}
      />
      {totals.expressFee ? <Row label={t('express')} value={f.money(totals.expressFee)} /> : null}
      {totals.discount && basket.promoCode ? (
        <Row
          label={t('promo', { code: basket.promoCode })}
          value={`– ${f.money(totals.discount)}`}
          good
        />
      ) : null}
      {withCredit && totals.credit ? (
        <Row label={t('credit')} value={`– ${f.money(totals.credit)}`} good />
      ) : null}
      <span className="my-1 h-px bg-rim" />
      <div className="flex items-center justify-between">
        <Text weight={600} tone="muted">
          {t('total')}
        </Text>
        <span aria-live="polite">
          <Text variant="heading" tabular>
            {f.money(total)}
          </Text>
        </span>
      </div>
    </div>
  );
}
