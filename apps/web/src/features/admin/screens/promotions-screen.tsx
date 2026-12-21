'use client';

import { useAdminPromotions, useSetPromotionActive } from '@dhulai/api-client';
import type { AdminPromotion } from '@dhulai/contracts';
import { Text, Toggle, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { LoadingBlocks } from '@/components/query-state';
import { rs } from '@/lib/format';
import { AdminPage } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';
import { PromoForm } from '../components/promo-form';

/** Promotions: codes with an on/off switch and a create form. */
export function PromotionsScreen() {
  const t = useTranslations('web.admin.promotions');
  const tw = useTranslations('web.admin');
  const toast = useToast();
  const promos = useAdminPromotions();
  const setActive = useSetPromotionActive();
  const items = promos.data?.items ?? [];

  const discount = (p: AdminPromotion) => {
    if (p.kind === 'percent') {
      const base = t('percentValue', { value: p.value });
      return p.maxDiscount ? `${base}, ${t('upTo', { amount: rs(p.maxDiscount) })}` : base;
    }
    return p.kind === 'flat' ? rs(p.value) : t('kind.free_delivery');
  };
  const flip = (p: AdminPromotion, active: boolean) =>
    setActive.mutate(
      { promotionId: p.id, active },
      {
        onSuccess: () =>
          toast.show(t('toggled', { code: p.code, state: t(active ? 'on' : 'off') })),
      },
    );

  const columns: Column<AdminPromotion>[] = [
    {
      key: 'code',
      header: t('code'),
      cell: (p) => <b className="tracking-wide">{p.code}</b>,
      sort: (p) => p.code,
      csv: (p) => p.code,
    },
    { key: 'discount', header: t('discount'), cell: discount, csv: discount },
    {
      key: 'min',
      header: t('minOrder'),
      cell: (p) => rs(p.minOrder),
      sort: (p) => p.minOrder,
      csv: (p) => String(p.minOrder / 100),
      align: 'end',
    },
    {
      key: 'until',
      header: t('validUntil'),
      cell: (p) => p.validUntil,
      sort: (p) => p.validUntil,
      csv: (p) => p.validUntil,
    },
    {
      key: 'used',
      header: t('usage'),
      cell: (p) => (p.usageLimit ? `${p.used} / ${p.usageLimit}` : `${p.used} · ${t('noLimit')}`),
      sort: (p) => p.used,
      csv: (p) => String(p.used),
      align: 'end',
    },
    {
      key: 'active',
      header: t('active'),
      cell: (p) => (
        <Toggle
          value={p.active}
          onChange={(v) => flip(p, v)}
          accessibilityLabel={`${t('active')}: ${p.code}`}
        />
      ),
      sort: (p) => (p.active ? 1 : 0),
      csv: (p) => (p.active ? 'yes' : 'no'),
    },
  ];

  return (
    <AdminPage
      access="promotions"
      title={tw('nav.promotions')}
      subtitle={
        promos.data
          ? t('subtitle', { active: items.filter((p) => p.active).length, total: items.length })
          : undefined
      }
    >
      <Text variant="caption" tone="muted">
        {t('note')}
      </Text>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        {promos.data ? (
          <DataTable
            caption={tw('nav.promotions')}
            rows={items}
            columns={columns}
            rowKey={(p) => p.id}
            exportName="dhulai-promotions"
          />
        ) : (
          <LoadingBlocks rows={4} height={56} />
        )}
        <PromoForm />
      </div>
    </AdminPage>
  );
}
