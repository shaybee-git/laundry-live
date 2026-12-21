'use client';

import { useAddCustomPiece, useCatalog, useCustomRange } from '@dhulai/api-client';
import type { Fabric, ServiceKey } from '@dhulai/contracts';
import {
  Button,
  Chip,
  Icon,
  QuantityStepper,
  SegmentedControl,
  Text,
  TextField,
  useToast,
} from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { type FormEvent, useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/use-format';
import { PageTitle } from '../components/page-title';

const FABRICS: readonly Fabric[] = ['cotton', 'silk', 'zari', 'wool', 'leather', 'other'];

/**
 * Custom piece (prototype `custom`): describe a garment that isn't listed and
 * the team quotes it. Photo upload waits for signed uploads (Phase 9).
 */
export function CustomPieceScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const router = useRouter();
  const catalog = useCatalog();
  const add = useAddCustomPiece();
  const [name, setName] = useState('');
  const [service, setService] = useState<ServiceKey>('dry_cleaning');
  const [fabric, setFabric] = useState<Fabric>('silk');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | undefined>();
  const range = useCustomRange(service);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      setError(t('custom.nameNeeded'));
      return;
    }
    add.mutate(
      { name: name.trim(), service, fabric, quantity, notes: notes.trim(), photoCount: 0 },
      {
        onSuccess: () => {
          toast.show(t('custom.added'));
          router.replace(ROUTES.basket);
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );
  };

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex w-full max-w-[640px] flex-col gap-5">
      <PageTitle>{t('custom.heading')}</PageTitle>
      <Text tone="muted">{t('custom.body')}</Text>
      <TextField
        label={t('custom.what')}
        icon="sparkle"
        value={name}
        onChange={(e) => {
          setName(e.target.value);
          setError(undefined);
        }}
        placeholder={t('custom.whatPlaceholder')}
        maxLength={80}
        error={error}
      />
      <div className="flex flex-col gap-2">
        <Text variant="label">{t('custom.service')}</Text>
        <SegmentedControl<ServiceKey>
          accessibilityLabel={t('custom.service')}
          value={service}
          onChange={setService}
          options={(catalog.data?.services ?? []).map((s) => ({ value: s.key, label: s.name }))}
        />
      </div>
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-display text-label text-ink">{t('custom.fabric')}</legend>
        <div className="flex flex-wrap gap-2">
          {FABRICS.map((x) => (
            <Chip
              key={x}
              label={t(`custom.${x}`)}
              selected={x === fabric}
              onPress={() => setFabric(x)}
            />
          ))}
        </div>
      </fieldset>
      <div className="flex items-center justify-between rounded-[22px] border border-rim bg-card p-4">
        <Text tone="muted">{t('custom.quantity')}</Text>
        <QuantityStepper
          itemName={name || t('custom.title')}
          count={quantity}
          max={20}
          onChange={(n) => setQuantity(Math.max(1, n))}
        />
      </div>
      <TextField
        label={t('custom.details')}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        maxLength={500}
      />
      <div className="flex items-center gap-3 rounded-[22px] bg-tint-1 p-4">
        <span className="text-primary">
          <Icon name="tag" />
        </span>
        <span className="flex flex-col">
          <Text weight={700}>
            {t('custom.typical', {
              range: range.data ? `${f.money(range.data.min)} – ${f.money(range.data.max)}` : '…',
            })}
          </Text>
          <Text variant="caption" tone="muted">
            {t('custom.quoteNote')}
          </Text>
        </span>
      </div>
      <Button
        type="submit"
        title={t('custom.add')}
        fullWidth
        loading={add.isPending}
        testID="add-custom"
      />
    </form>
  );
}
