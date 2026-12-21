'use client';

import { Zone } from '@dhulai/contracts';
import { Button, Chip, Text, TextField } from '@dhulai/ui-web';
import { normalizePkMobile } from '@dhulai/utils';
import { useTranslations } from 'next-intl';
import { type FormEvent, useState } from 'react';

type Field = 'shop' | 'contact' | 'phone' | 'area';

/**
 * Laundry partner enquiry. Checked in the browser only: there is no enquiry
 * endpoint until the backend phases, so nothing is sent or stored yet.
 */
export function PartnerEnquiryForm() {
  const t = useTranslations('web.partners.form');
  const [values, setValues] = useState({ shop: '', contact: '', phone: '', capacity: '' });
  const [area, setArea] = useState<Zone | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [sent, setSent] = useState(false);

  const set = (key: keyof typeof values) => (event: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [key]: event.target.value }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: Partial<Record<Field, string>> = {};
    if (values.shop.trim().length < 2) next.shop = t('errorShop');
    if (values.contact.trim().length < 2) next.contact = t('errorContact');
    if (!normalizePkMobile(values.phone)) next.phone = t('errorPhone');
    if (!area) next.area = t('errorArea');
    setErrors(next);
    if (Object.keys(next).length === 0) setSent(true);
  };

  if (sent) {
    return (
      <div role="status" className="glass-card border border-rim bg-card rounded-[32px] p-8">
        <Text variant="heading">{t('sent')}</Text>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={submit}
      aria-labelledby="enquiry-title"
      className="glass-card border border-rim bg-card flex flex-col gap-4 rounded-[32px] p-6 md:p-8"
    >
      <Text variant="heading" as="h3" id="enquiry-title">
        {t('title')}
      </Text>
      <TextField
        label={t('shop')}
        value={values.shop}
        onChange={set('shop')}
        maxLength={80}
        error={errors.shop}
        autoComplete="organization"
      />
      <TextField
        label={t('contact')}
        value={values.contact}
        onChange={set('contact')}
        maxLength={80}
        error={errors.contact}
        autoComplete="name"
      />
      <TextField
        label={t('phone')}
        value={values.phone}
        onChange={set('phone')}
        inputMode="tel"
        maxLength={16}
        error={errors.phone}
        autoComplete="tel"
      />
      <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
        <legend className="mb-2 font-body text-caption font-semibold text-muted">
          {t('area')}
        </legend>
        <div className="flex flex-wrap gap-2">
          {Zone.options.map((zone) => (
            <Chip key={zone} label={zone} selected={area === zone} onPress={() => setArea(zone)} />
          ))}
        </div>
        {errors.area ? (
          <p role="alert" className="m-0 font-body text-caption text-danger-fg">
            {errors.area}
          </p>
        ) : null}
      </fieldset>
      <TextField
        label={t('capacity')}
        value={values.capacity}
        onChange={set('capacity')}
        inputMode="numeric"
        maxLength={5}
      />
      <Button type="submit" title={t('send')} fullWidth />
    </form>
  );
}
