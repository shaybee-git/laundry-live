'use client';

import { useRespondToQuote, useSetBasketItem, useSetLineQuantity } from '@dhulai/api-client';
import type { BasketLine, Catalog, ServiceKey } from '@dhulai/contracts';
import { Button, Icon, QuantityStepper, StatusPill, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Fragment } from 'react';
import { ROUTES } from '@/constants/routes';
import { asIcon } from '@/lib/icons';
import { useFormat } from '@/lib/use-format';

function Line({ line }: { line: BasketLine }) {
  const t = useTranslations('basketScreen');
  const f = useFormat();
  const setItem = useSetBasketItem();
  const setLine = useSetLineQuantity();
  const respond = useRespondToQuote();
  const quote = line.custom;
  const change = (quantity: number) =>
    line.itemId
      ? setItem.mutate({ itemId: line.itemId, service: line.service, quantity })
      : setLine.mutate({ lineId: line.id, quantity });
  return (
    <li className="flex flex-col gap-2">
      <div className="flex min-h-12 items-center gap-3">
        <Text weight={600} className="min-w-0 flex-1">
          {line.name}
        </Text>
        {quote?.status === 'QUOTE_PENDING' ? (
          <StatusPill label={t('quotePending')} tone="warning" />
        ) : line.lineTotal !== null ? (
          <Text variant="caption" tone="muted" tabular>
            {f.money(line.lineTotal)}
          </Text>
        ) : null}
        <QuantityStepper itemName={line.name} count={line.quantity} onChange={change} />
      </div>
      {quote?.status === 'QUOTED' && line.unitPrice !== null ? (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl bg-info-bg py-1 ps-3 pe-1">
          <span className="flex-1 text-caption font-semibold text-info-fg">
            {t('quoteReady', { price: f.money(line.unitPrice) })}
          </span>
          <Button
            title={t('declineQuote')}
            variant="ghost"
            small
            onPress={() => respond.mutate({ lineId: line.id, accept: false })}
          />
          <Button
            title={t('acceptQuote')}
            small
            loading={respond.isPending}
            onPress={() => respond.mutate({ lineId: line.id, accept: true })}
          />
        </div>
      ) : null}
    </li>
  );
}

/** Basket lines grouped by service, with inline steppers (prototype `basket`). */
export function BasketLines({
  lines,
  catalog,
}: {
  lines: BasketLine[];
  catalog: Catalog | undefined;
}) {
  const t = useTranslations('basketScreen');
  const groups = new Map<ServiceKey, BasketLine[]>();
  for (const line of lines) groups.set(line.service, [...(groups.get(line.service) ?? []), line]);
  return (
    <div className="glass-card flex flex-col gap-2 rounded-[28px] border border-rim bg-card p-5">
      {[...groups.entries()].map(([service, items], index) => {
        const info = catalog?.services.find((s) => s.key === service);
        return (
          <Fragment key={service}>
            {index > 0 ? <span className="my-2 h-px bg-rim" /> : null}
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 font-semibold text-primary">
                <Icon name={asIcon(info?.icon ?? 'wash', 'wash')} size="s" />
                {info?.name ?? service}
              </span>
              {index === 0 ? (
                <Link
                  href={`${ROUTES.app}?service=${service}`}
                  className="flex min-h-11 items-center text-caption font-bold text-primary"
                >
                  {t('addItems')}
                </Link>
              ) : null}
            </div>
            <ul className="m-0 flex list-none flex-col gap-1 p-0">
              {items.map((line) => (
                <Line key={line.id} line={line} />
              ))}
            </ul>
          </Fragment>
        );
      })}
    </div>
  );
}
