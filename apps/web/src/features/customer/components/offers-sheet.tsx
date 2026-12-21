'use client';

import { ApiError, usePromos, useUpdateBasket } from '@dhulai/api-client';
import type { Promo } from '@dhulai/contracts';
import { BottomSheet, Button, StatusPill, Text, TextField } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useFormat } from '@/lib/use-format';
import { LoadingBlocks } from '@/components/query-state';

function Coupon({
  promo,
  applied,
  onPress,
}: {
  promo: Promo;
  applied: boolean;
  onPress: () => void;
}) {
  const t = useTranslations('offers');
  const f = useFormat();
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={!promo.eligible}
      aria-pressed={applied}
      className={`flex overflow-hidden rounded-[22px] border border-rim bg-card text-start disabled:opacity-50 ${applied ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
    >
      <span
        className={`flex w-[88px] shrink-0 flex-col items-center justify-center border-e-2 border-dashed border-field py-4 ${applied ? 'bg-[#315CF5] text-white' : 'bg-tint-1 text-primary'}`}
      >
        <span className="font-display text-[22px] font-bold">{promo.headline}</span>
        <span className="text-caption">{t('off')}</span>
      </span>
      <span className="flex flex-1 flex-col gap-1 p-3">
        <span className="flex items-center gap-2">
          <Text weight={700}>{promo.code}</Text>
          {promo.bestValue ? <StatusPill label={t('bestValue')} tone="warning" /> : null}
        </span>
        <Text variant="caption" tone="muted">
          {promo.description}
        </Text>
        <span
          className={`text-caption font-semibold ${promo.eligible ? 'text-success-fg' : 'text-muted'}`}
        >
          {promo.eligible ? t('save', { amount: f.money(promo.savings) }) : t('notEligible')}
        </span>
      </span>
    </button>
  );
}

/** Offers for you (prototype promo sheet): best code first, or type one in. One per order. */
export function OffersSheet({
  visible,
  applied,
  onClose,
}: {
  visible: boolean;
  applied: string | null;
  onClose: () => void;
}) {
  const t = useTranslations();
  const promos = usePromos();
  const update = useUpdateBasket();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | undefined>();

  const apply = (promoCode: string | null) => {
    setError(undefined);
    update.mutate(
      { promoCode },
      {
        onSuccess: () => {
          setCode('');
          onClose();
        },
        onError: (e) =>
          setError(
            e instanceof ApiError && e.code === 'PROMO_NOT_ELIGIBLE'
              ? t('offers.notEligible')
              : e instanceof ApiError && e.code === 'NOT_FOUND'
                ? t('offers.notFound')
                : t('app.errorBody'),
          ),
      },
    );
  };

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('offers.title')}>
      <form
        className="flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim().length >= 3) apply(code.trim());
        }}
      >
        <div className="flex-1">
          <TextField
            label={t('offers.code')}
            icon="tag"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder={t('offers.enterCode')}
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={30}
            error={error}
          />
        </div>
        <Button
          type="submit"
          title={t('offers.apply')}
          small
          disabled={code.trim().length < 3}
          loading={update.isPending}
        />
      </form>
      <div className="flex flex-col gap-3">
        {promos.data ? (
          promos.data.map((promo) => (
            <Coupon
              key={promo.code}
              promo={promo}
              applied={promo.code === applied}
              onPress={() => apply(promo.code)}
            />
          ))
        ) : (
          <LoadingBlocks rows={3} height={96} />
        )}
      </div>
      <div className="flex items-center justify-between">
        <Text variant="caption" tone="muted">
          {t('offers.onePerOrder')}
        </Text>
        {applied ? (
          <Button title={t('offers.remove')} variant="ghost" small onPress={() => apply(null)} />
        ) : null}
      </div>
    </BottomSheet>
  );
}
