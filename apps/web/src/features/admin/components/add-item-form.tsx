'use client';

import { useAddCatalogItem } from '@dhulai/api-client';
import {
  CATALOG_ICONS,
  CreateCatalogItem,
  type ItemCategory,
  type ServiceKey,
} from '@dhulai/contracts';
import { Button, Icon, SegmentedControl, Text, TextField, Toggle, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { paisaFromRupees } from '@/lib/format';
import { Panel } from './admin-page';

const SERVICES: readonly ServiceKey[] = ['laundry', 'dry_cleaning', 'ironing'];
type Hours = '24' | '48' | '72';

/** Add item (prototype `w-acatalog`): prices per service, live in the customer app on save. */
export function AddItemForm() {
  const t = useTranslations('admin');
  const toast = useToast();
  const add = useAddCatalogItem();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('men');
  const [icon, setIcon] = useState<(typeof CATALOG_ICONS)[number]>('shirt');
  const [prices, setPrices] = useState<Record<ServiceKey, string>>({
    laundry: '',
    dry_cleaning: '',
    ironing: '',
  });
  const [hours, setHours] = useState<Hours>('48');
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const save = (event: FormEvent) => {
    event.preventDefault();
    const offered = Object.fromEntries(
      SERVICES.map(
        (k) => [k, prices[k].trim() ? paisaFromRupees(prices[k]) : null] as const,
      ).filter((e): e is [ServiceKey, number] => e[1] !== null && e[1] > 0),
    );
    const parsed = CreateCatalogItem.safeParse({
      name,
      category,
      icon,
      photoUploadId: null,
      prices: offered,
      turnaroundHours: Number(hours),
      visible,
    });
    if (!parsed.success) {
      setError(name.trim().length < 2 ? t('addItem.errorName') : t('addItem.errorPrice'));
      return;
    }
    setError(null);
    add.mutate(parsed.data, {
      onSuccess: () => {
        toast.show(t('addItem.saved', { name: parsed.data.name }));
        setName('');
        setPrices({ laundry: '', dry_cleaning: '', ironing: '' });
      },
      onError: () => toast.show(t('addItem.photoFailed')),
    });
  };

  return (
    <Panel title={t('catalog.add')}>
      <form noValidate onSubmit={save} className="flex flex-col gap-4">
        <TextField
          label={t('addItem.name')}
          placeholder={t('addItem.namePlaceholder')}
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={80}
          data-testid="item-name"
        />
        <SegmentedControl<ItemCategory>
          accessibilityLabel={t('addItem.category')}
          value={category}
          onChange={setCategory}
          options={(['men', 'women', 'household'] as const).map((c) => ({
            value: c,
            label: t(`addItem.cat.${c}`),
          }))}
        />
        <div role="radiogroup" aria-label={t('addItem.icon')} className="flex flex-wrap gap-2">
          {CATALOG_ICONS.map((ic) => (
            <button
              key={ic}
              type="button"
              role="radio"
              aria-checked={icon === ic}
              aria-label={ic}
              onClick={() => setIcon(ic)}
              className={`flex size-11 items-center justify-center rounded-xl border border-rim bg-card text-primary ${icon === ic ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
            >
              <Icon name={ic} size="s" />
            </button>
          ))}
        </div>
        <Text variant="caption" tone="muted">
          {t('addItem.prices')}
        </Text>
        <div className="grid grid-cols-3 gap-2">
          {SERVICES.map((k) => (
            <TextField
              key={k}
              label={`${t(`service.${k}`)} (Rs)`}
              inputMode="numeric"
              value={prices[k]}
              onChange={(e) => setPrices((p) => ({ ...p, [k]: e.target.value }))}
              maxLength={7}
              data-testid={`price-${k}`}
            />
          ))}
        </div>
        <SegmentedControl<Hours>
          accessibilityLabel={t('addItem.turnaround')}
          value={hours}
          onChange={setHours}
          options={(['24', '48', '72'] as const).map((h) => ({
            value: h,
            label: t('addItem.hours', { count: Number(h) }),
          }))}
        />
        <div className="flex items-center gap-3">
          <span className="flex flex-1 flex-col">
            <Text weight={700}>{t('addItem.visible')}</Text>
            <Text variant="caption" tone="muted">
              {t('addItem.visibleBody')}
            </Text>
          </span>
          <Toggle accessibilityLabel={t('addItem.visible')} value={visible} onChange={setVisible} />
        </div>
        {error ? (
          <p role="alert" className="m-0 text-caption font-semibold text-danger-fg">
            {error}
          </p>
        ) : null}
        <Button
          type="submit"
          title={t('addItem.save')}
          icon="check"
          fullWidth
          loading={add.isPending}
          testID="save-item"
        />
      </form>
    </Panel>
  );
}
