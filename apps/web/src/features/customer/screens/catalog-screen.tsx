'use client';

import { useBasket, useCatalog, useSetBasketItem } from '@dhulai/api-client';
import { type ItemCategory, ServiceKey } from '@dhulai/contracts';
import {
  Chip,
  EmptyState,
  Icon,
  QuantityStepper,
  SegmentedControl,
  Text,
  TextField,
} from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { asIcon } from '@/lib/icons';
import { useFormat } from '@/lib/use-format';
import { BasketSummary } from '../components/basket-summary';
import { PageTitle } from '../components/page-title';
import { QueryState } from '../components/query-state';

const CATEGORIES: readonly ItemCategory[] = ['men', 'women', 'household'];
const TINTS = [
  'bg-tint-1 text-primary',
  'bg-tint-2 text-sky',
  'bg-tint-3 text-indigo',
  'bg-soft text-ink',
];

/** Catalogue and basket (prototype `service`), with the basket beside it on wide screens. */
export function CatalogScreen() {
  const t = useTranslations();
  const f = useFormat();
  const params = useSearchParams();
  const [service, setService] = useState<ServiceKey>(
    ServiceKey.safeParse(params.get('service')).data ?? 'laundry',
  );
  const [category, setCategory] = useState<ItemCategory>('men');
  const [query, setQuery] = useState('');
  const catalog = useCatalog();
  const basket = useBasket();
  const setItem = useSetBasketItem();

  const countOf = (itemId: string) =>
    basket.data?.lines.find((l) => l.itemId === itemId && l.service === service)?.quantity ?? 0;

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="flex min-w-0 flex-col gap-5">
        <PageTitle>{t('web.shop.heading')}</PageTitle>
        <QueryState query={catalog} rows={5}>
          {(data) => {
            const info = data.services.find((s) => s.key === service);
            const offered = data.items.filter((i) => (i.prices[service] ?? 0) > 0);
            const q = query.trim().toLowerCase();
            const items = q
              ? offered.filter((i) => i.name.toLowerCase().includes(q))
              : offered.filter((i) => i.category === category);
            return (
              <>
                <div
                  role="tablist"
                  aria-label={t('catalog.services')}
                  className="flex flex-wrap gap-2"
                >
                  {data.services.map((s) => (
                    <Chip
                      key={s.key}
                      label={s.title}
                      icon={asIcon(s.icon, 'wash')}
                      selected={s.key === service}
                      onPress={() => setService(s.key)}
                    />
                  ))}
                </div>
                {info ? (
                  <p className="m-0 flex flex-wrap items-center gap-1.5 text-caption text-muted">
                    <Icon name="clock" size="s" />
                    {t('catalog.backIn', { hours: info.turnaroundHours })}
                    <span aria-hidden="true">·</span>
                    <Icon name="truck" size="s" />
                    {t('catalog.freePickupOver', { amount: f.money(data.freeDeliveryFrom) })}
                  </p>
                ) : null}
                <div className="grid gap-3 md:grid-cols-[1fr_minmax(0,320px)]">
                  <SegmentedControl<ItemCategory>
                    accessibilityLabel={t('catalog.category')}
                    value={category}
                    onChange={setCategory}
                    options={CATEGORIES.map((c) => ({ value: c, label: t(`catalog.${c}`) }))}
                  />
                  <TextField
                    label={t('catalog.search')}
                    icon="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t('catalog.searchPlaceholder', { service: info?.name ?? '' })}
                    type="search"
                  />
                </div>
                {items.length === 0 ? <EmptyState title={t('catalog.noResults')} /> : null}
                <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2">
                  {items.map((item, i) => (
                    <li
                      key={`${service}:${item.id}`}
                      className="glass-card flex items-center gap-3 rounded-[24px] border border-rim bg-card p-3"
                    >
                      <span
                        className={`flex size-[56px] shrink-0 items-center justify-center rounded-[18px] ${TINTS[i % TINTS.length]}`}
                      >
                        <Icon name={asIcon(item.icon)} size="l" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <Text variant="label" className="truncate">
                          {item.name}
                        </Text>
                        <Text variant="caption" tone="muted">
                          {t('catalog.perPiece', { price: f.money(item.prices[service] ?? 0) })}
                        </Text>
                      </span>
                      <QuantityStepper
                        itemName={item.name}
                        count={countOf(item.id)}
                        onChange={(quantity) =>
                          setItem.mutate({ itemId: item.id, service, quantity })
                        }
                        testID={`item-${item.id}`}
                      />
                    </li>
                  ))}
                </ul>
                <Link
                  href={ROUTES.custom}
                  className="flex items-center gap-3 rounded-[24px] border-[1.5px] border-dashed border-primary/40 p-3 hover:bg-tint-1"
                >
                  <span className="flex size-[56px] shrink-0 items-center justify-center rounded-[18px] bg-tint-1 text-primary">
                    <Icon name="sparkle" size="l" />
                  </span>
                  <span className="flex flex-1 flex-col gap-1">
                    <Text variant="label">{t('catalog.customTitle')}</Text>
                    <Text variant="caption" tone="muted">
                      {t('catalog.customBody')}
                    </Text>
                  </span>
                  <Icon name="chev" size="s" />
                </Link>
              </>
            );
          }}
        </QueryState>
      </div>
      <BasketSummary />
    </div>
  );
}
