'use client';

import { useAdminSettings, useSaveSettings } from '@dhulai/api-client';
import { type AdminSettings, UpdateSettings } from '@dhulai/contracts';
import { Button, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';
import { paisaFromRupees } from '@/lib/format';
import { Panel } from './admin-page';

const MONEY = ['freeDeliveryFrom', 'deliveryFee', 'expressFee', 'cancellationFee'] as const;
const PLAIN = ['commissionPercent', 'damageClaimHours'] as const;
type Field = (typeof MONEY)[number] | (typeof PLAIN)[number];

const toForm = (s: AdminSettings): Record<Field, string> => ({
  freeDeliveryFrom: String(s.freeDeliveryFrom / 100),
  deliveryFee: String(s.deliveryFee / 100),
  expressFee: String(s.expressFee / 100),
  cancellationFee: String(s.cancellationFee / 100),
  commissionPercent: String(s.commissionPercent),
  damageClaimHours: String(s.damageClaimHours),
});

function Form({ settings }: { settings: AdminSettings }) {
  const t = useTranslations('admin.settings');
  const tw = useTranslations('web.admin.settings');
  const toast = useToast();
  const save = useSaveSettings();
  const [form, setForm] = useState(() => toForm(settings));
  const [error, setError] = useState<string | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const money = Object.fromEntries(MONEY.map((k) => [k, paisaFromRupees(form[k]) ?? -1]));
    const plain = Object.fromEntries(
      PLAIN.map((k) => [k, /^\d{1,3}$/.test(form[k].trim()) ? Number(form[k]) : -1]),
    );
    const parsed = UpdateSettings.safeParse({ ...money, ...plain });
    if (!parsed.success) {
      setError(t('invalid'));
      return;
    }
    setError(null);
    save.mutate(parsed.data, {
      onSuccess: () => toast.show(t('saved')),
      onError: () => setError(t('invalid')),
    });
  };

  return (
    <Panel title={tw('fees')}>
      <form noValidate onSubmit={submit} className="flex flex-col gap-4">
        <div className="grid gap-3 sm:grid-cols-2">
          {[...MONEY, ...PLAIN].map((k) => (
            <TextField
              key={k}
              label={t(`field.${k}`)}
              prefix={(MONEY as readonly string[]).includes(k) ? 'Rs' : undefined}
              inputMode="numeric"
              maxLength={7}
              value={form[k]}
              onChange={(e) => setForm((f) => ({ ...f, [k]: e.target.value }))}
            />
          ))}
        </div>
        {error ? (
          <p role="alert" className="m-0 text-caption text-danger-fg">
            {error}
          </p>
        ) : null}
        <Button title={t('save')} type="submit" loading={save.isPending} />
      </form>
    </Panel>
  );
}

/** Fees and policies the server prices every order with. */
export function FeesForm() {
  const settings = useAdminSettings();
  return settings.data ? <Form settings={settings.data} /> : null;
}
