'use client';

import { useAdminPartners } from '@dhulai/api-client';
import type { AdminPartnerRow } from '@dhulai/contracts';
import { useTranslations } from 'next-intl';
import { LoadingBlocks } from '@/components/query-state';
import { rs, rsCompact } from '@/lib/format';
import { AdminPage, Kpis } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';

/** Laundry partners: capacity, work in the shop, quality and what they are owed. */
export function AdminPartnersScreen() {
  const t = useTranslations('web.admin.partners');
  const tw = useTranslations('web.admin');
  const partners = useAdminPartners();
  const items = partners.data?.items ?? [];
  const sum = (f: (p: AdminPartnerRow) => number) => items.reduce((a, p) => a + f(p), 0);
  const columns: Column<AdminPartnerRow>[] = [
    {
      key: 'shop',
      header: t('shop'),
      cell: (p) => <b>{p.shopName}</b>,
      sort: (p) => p.shopName,
      csv: (p) => p.shopName,
    },
    {
      key: 'area',
      header: t('area'),
      cell: (p) => p.area,
      sort: (p) => p.area,
      csv: (p) => p.area,
    },
    {
      key: 'staff',
      header: t('staff'),
      cell: (p) => p.staff,
      sort: (p) => p.staff,
      csv: (p) => String(p.staff),
      align: 'end',
    },
    {
      key: 'capacity',
      header: t('capacity'),
      cell: (p) => p.capacity,
      sort: (p) => p.capacity,
      csv: (p) => String(p.capacity),
      align: 'end',
    },
    {
      key: 'inShop',
      header: t('inShop'),
      cell: (p) => p.inShop,
      sort: (p) => p.inShop,
      csv: (p) => String(p.inShop),
      align: 'end',
    },
    {
      key: 'ready',
      header: t('ready'),
      cell: (p) => p.ready,
      sort: (p) => p.ready,
      csv: (p) => String(p.ready),
      align: 'end',
    },
    {
      key: 'onTime',
      header: t('onTime'),
      cell: (p) => `${p.onTimePercent}%`,
      sort: (p) => p.onTimePercent,
      csv: (p) => String(p.onTimePercent),
      align: 'end',
    },
    {
      key: 'rating',
      header: t('rating'),
      cell: (p) => `${p.rating.toFixed(1)} ★`,
      sort: (p) => p.rating,
      csv: (p) => p.rating.toFixed(1),
      align: 'end',
    },
    {
      key: 'earned',
      header: t('earned'),
      cell: (p) => rs(p.earnedToday),
      sort: (p) => p.earnedToday,
      csv: (p) => String(p.earnedToday / 100),
      align: 'end',
    },
    {
      key: 'payout',
      header: t('payout'),
      cell: (p) => <b>{rs(p.payoutDue)}</b>,
      sort: (p) => p.payoutDue,
      csv: (p) => String(p.payoutDue / 100),
      align: 'end',
    },
  ];
  return (
    <AdminPage
      access="partners"
      title={tw('nav.partners')}
      subtitle={partners.data ? t('subtitle', { count: items.length }) : undefined}
    >
      {!partners.data ? (
        <LoadingBlocks rows={3} height={60} />
      ) : (
        <>
          <Kpis
            items={[
              { label: t('inShop'), value: String(sum((p) => p.inShop)) },
              { label: t('ready'), value: String(sum((p) => p.ready)) },
              { label: t('capacity'), value: String(sum((p) => p.capacity)) },
              {
                label: t('payout'),
                value: rsCompact(sum((p) => p.payoutDue)),
                note: items[0]?.payoutLabel,
              },
            ]}
          />
          <DataTable
            caption={tw('nav.partners')}
            rows={items}
            columns={columns}
            rowKey={(p) => p.id}
            exportName="dhulai-partners"
          />
        </>
      )}
    </AdminPage>
  );
}
