'use client';

import { ApiError, useCreatePromotion } from '@dhulai/api-client';
import { CreatePromotion, type ServiceKey } from '@dhulai/contracts';
import { Button, Chip, SegmentedControl, Text, TextField, Toggle, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { paisaFromRupees } from '@/lib/format';
import { Panel } from './admin-page';

const SERVICES: readonly ServiceKey[] = ['laundry', 'dry_cleaning', 'ironing'];
type Kind = 'percent' | 'flat';

const blank = {
  code: '',
  value: '',
  maxDiscount: '',
  minOrder: '',
  validUntil: '',
  usageLimit: '',
};

/** New promo code. The server re-checks everything; one promo per order (Phase 7 applies it). */
export function PromoForm() {
  const t = useTranslations('web.admin.promotions');
  const ta = useTranslations('admin');
  const toast = useToast();
  const create = useCreatePromotion();
  const [kind, setKind] = useState<Kind>('percent');
  const [form, setForm] = useState(blank);
  const [services, setServices] = useState<ServiceKey[]>([...SERVICES]);
  const [firstOrder, setFirstOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof blank) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const save = (event: FormEvent) => {
    event.preventDefault();
    const rupees = (s: string) => (s.trim() ? paisaFromRupees(s) : null);
    const parsed = CreatePromotion.safeParse({
      code: form.code,
      kind,
      value: kind === 'percent' ? Number(form.value) : (rupees(form.value) ?? -1),
      maxDiscount: kind === 'percent' ? rupees(form.maxDiscount) : null,
      minOrder: rupees(form.minOrder) ?? 0,
      validUntil: form.validUntil,
      usageLimit: form.usageLimit.trim() ? Number(form.usageLimit) : null,
      firstOrderOnly: firstOrder,
      services,
    });
    if (!parsed.success) {
      setError(t('invalid'));
      return;
    }
    setError(null);
    create.mutate(parsed.data, {
      onSuccess: (p) => {
        toast.show(t('created', { code: p.code }));
        setForm(blank);
      },
      onError: (e) =>
        setError(e instanceof ApiError && e.code === 'CONFLICT' ? t('duplicate') : t('invalid')),
    });
  };

  const toggleService = (s: ServiceKey) =>
    setServices((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <Panel title={t('create')}>
      <form noValidate onSubmit={save} className="flex flex-col gap-4">
        <TextField
          label={t('code')}
          value={form.code}
          onChange={set('code')}
          maxLength={20}
          autoCapitalize="characters"
          data-testid="promo-code"
        />
        <SegmentedControl<Kind>
          accessibilityLabel={t('kindLabel')}
          value={kind}
          onChange={setKind}
          options={(['percent', 'flat'] as const).map((k) => ({ value: k, label: t(`kind.${k}`) }))}
        />
        <div className="grid grid-cols-2 gap-2">
          <TextField
            label={kind === 'percent' ? `${t('value')} (%)` : `${t('value')} (Rs)`}
            inputMode="numeric"
            value={form.value}
            onChange={set('value')}
            maxLength={7}
          />
          {kind === 'percent' ? (
            <TextField
              label={t('maxDiscount')}
              inputMode="numeric"
              value={form.maxDiscount}
              onChange={set('maxDiscount')}
              maxLength={7}
            />
          ) : null}
          <TextField
            label={`${t('minOrder')} (Rs)`}
            inputMode="numeric"
            value={form.minOrder}
            onChange={set('minOrder')}
            maxLength={7}
          />
          <TextField
            label={t('usageLimit')}
            inputMode="numeric"
            value={form.usageLimit}
            onChange={set('usageLimit')}
            maxLength={7}
          />
          <TextField
            label={t('validUntil')}
            type="date"
            value={form.validUntil}
            onChange={set('validUntil')}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Text variant="caption" tone="muted">
            {t('services')}
          </Text>
          <div className="flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <Chip
                key={s}
                label={ta(`service.${s}`)}
                selected={services.includes(s)}
                onPress={() => toggleService(s)}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <Text>{t('firstOrder')}</Text>
          <Toggle
            value={firstOrder}
            onChange={setFirstOrder}
            accessibilityLabel={t('firstOrder')}
          />
        </div>
        {error ? (
          <p role="alert" className="m-0 text-caption text-danger-fg">
            {error}
          </p>
        ) : null}
        <Button title={t('save')} type="submit" fullWidth loading={create.isPending} />
      </form>
    </Panel>
  );
}
