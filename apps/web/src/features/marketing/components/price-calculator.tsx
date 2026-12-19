'use client';

import type { CatalogItem, ServiceKey } from '@dhulai/contracts';
import { useCatalog, useSetBasketItem } from '@dhulai/api-client';
import {
  Button,
  QuantityStepper,
  SegmentedControl,
  Skeleton,
  StatusPill,
  Text,
} from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { rs } from '@/lib/format';

const SHOWN = 3;
/** Opening counts, like the prototype's 5 shirts, 3 trousers and 2 bedsheets. */
const STARTER = [5, 3, 2];

/**
 * Hero price card (prototype "Instant price"). Prices come from the catalogue
 * API, never from the page; "Book these" puts the pieces in the basket.
 */
export function PriceCalculator() {
  const t = useTranslations('web.calculator');
  const tAdmin = useTranslations('admin.service');
  const router = useRouter();
  const catalog = useCatalog();
  const setItem = useSetBasketItem();
  const [service, setService] = useState<ServiceKey>('laundry');
  const [picked, setPicked] = useState<Partial<Record<ServiceKey, Record<string, number>>>>({});
  const [booking, setBooking] = useState(false);

  if (!catalog.data) {
    return (
      <div className="flex flex-col gap-3" aria-busy="true">
        <Skeleton height={24} width="60%" />
        <Skeleton height={40} />
        <Skeleton height={120} />
      </div>
    );
  }

  const items = catalog.data.items.filter((item) => item.prices[service]).slice(0, SHOWN);
  const starter = Object.fromEntries(
    items.slice(0, STARTER.length).map((item, i) => [item.id, STARTER[i] ?? 0]),
  );
  const counts = picked[service] ?? starter;
  const price = (item: CatalogItem) => item.prices[service] ?? 0;
  const total = items.reduce((sum, item) => sum + (counts[item.id] ?? 0) * price(item), 0);
  const hours = catalog.data.services.find((s) => s.key === service)?.turnaroundHours ?? 48;

  const change = (id: string, count: number) =>
    setPicked((all) => ({ ...all, [service]: { ...counts, [id]: count } }));

  const book = async () => {
    setBooking(true);
    try {
      for (const item of items) {
        const quantity = counts[item.id] ?? 0;
        if (quantity > 0) await setItem.mutateAsync({ itemId: item.id, service, quantity });
      }
      router.push(ROUTES.basket);
    } finally {
      setBooking(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Text variant="heading" as="h2">
          {t('title')}
        </Text>
        <StatusPill tone="success" label={t('hours', { count: hours })} />
      </div>
      <SegmentedControl
        accessibilityLabel={t('service')}
        value={service}
        onChange={setService}
        options={(['laundry', 'dry_cleaning', 'ironing'] as const).map((key) => ({
          value: key,
          label: tAdmin(key),
        }))}
      />
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3">
            <span className="flex min-w-0 flex-col">
              <Text weight={600} className="truncate">
                {item.name}
              </Text>
              <Text variant="caption" tone="muted">
                {rs(price(item))}
              </Text>
            </span>
            <QuantityStepper
              itemName={item.name}
              count={counts[item.id] ?? 0}
              onChange={(n) => change(item.id, n)}
              max={50}
            />
          </li>
        ))}
      </ul>
      <span className="h-px bg-rim" />
      <div className="flex items-center justify-between">
        <Text weight={700}>{t('total')}</Text>
        <span aria-live="polite">
          <Text variant="heading" tabular>
            {rs(total)}
          </Text>
        </span>
      </div>
      <Text variant="caption" tone="muted">
        {total >= catalog.data.freeDeliveryFrom
          ? `${t('delivery')} · ${t('free')}`
          : t('freeFrom', { amount: rs(catalog.data.freeDeliveryFrom) })}
      </Text>
      <Button
        title={t('book')}
        onPress={() => void book()}
        loading={booking}
        disabled={total === 0}
        fullWidth
      />
      <Text variant="caption" tone="muted">
        {t('note')}
      </Text>
    </div>
  );
}
