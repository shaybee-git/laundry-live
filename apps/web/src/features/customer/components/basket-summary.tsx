'use client';

import { useBasket } from '@dhulai/api-client';
import { Button, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/use-format';

/** Sticky basket card beside the catalogue (the web's BasketDock). */
export function BasketSummary() {
  const t = useTranslations();
  const f = useFormat();
  const router = useRouter();
  const basket = useBasket();
  const totals = basket.data?.totals;
  const pieces = totals?.pieces ?? 0;
  return (
    <aside
      aria-labelledby="summary-title"
      className="glass-card flex flex-col gap-3 rounded-[28px] border border-rim bg-card p-5 lg:sticky lg:top-24"
    >
      <Text variant="label" as="h2" id="summary-title">
        {t('web.shop.summary')}
      </Text>
      {pieces === 0 ? (
        <Text tone="muted">{t('web.shop.summaryEmpty')}</Text>
      ) : (
        <>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
            {basket.data?.lines.map((line) => (
              <li key={line.id} className="flex justify-between gap-3 text-caption">
                <span className="truncate text-ink">{`${line.quantity} × ${line.name}`}</span>
                <span className="text-muted tabular-nums">
                  {line.lineTotal !== null ? f.money(line.lineTotal) : '…'}
                </span>
              </li>
            ))}
          </ul>
          <span className="h-px bg-rim" />
          <div className="flex items-center justify-between">
            <Text weight={600} tone="muted">
              {t('basketScreen.subtotal', { count: pieces })}
            </Text>
            <Text variant="heading" tabular>
              {f.money(totals?.subtotal ?? 0)}
            </Text>
          </div>
        </>
      )}
      <Button
        title={t('web.shop.viewBasket')}
        trailingIcon="chev"
        fullWidth
        disabled={pieces === 0}
        onPress={() => router.push(ROUTES.basket)}
        testID="view-basket"
      />
    </aside>
  );
}
