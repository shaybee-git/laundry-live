'use client';

import { useAdminRiders } from '@dhulai/api-client';
import type { AdminRiderRow, AdminRiderTab } from '@dhulai/contracts';
import { Avatar, Chip, StatusPill, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { rs } from '@/lib/format';
import { AdminPage, Panel } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';
import { RiderReview, STATUS_TONE } from '../components/rider-review';

const TABS: readonly AdminRiderTab[] = ['applications', 'active', 'banned'];

/** Riders & approvals (prototype `w-ariders`): queue table plus the review panel. */
export function RidersScreen() {
  const t = useTranslations('admin.riders');
  const tw = useTranslations('web.admin');
  const [tab, setTab] = useState<AdminRiderTab>('applications');
  const [selected, setSelected] = useState<string | null>(null);
  const list = useAdminRiders(tab);
  const active = useAdminRiders('active');
  const pending = list.data?.pendingCount ?? 0;
  const items = list.data?.items ?? [];
  const current = items.find((r) => r.id === selected) ?? items[0];

  const columns: Column<AdminRiderRow>[] = [
    {
      key: 'name',
      header: tw('riders.rider'),
      cell: (r) => (
        <span className="flex items-center gap-2">
          <Avatar name={r.name} size={36} />
          <b>{r.name}</b>
        </span>
      ),
      sort: (r) => r.name,
      csv: (r) => r.name,
    },
    {
      key: 'zone',
      header: tw('riders.zone'),
      cell: (r) => r.zone ?? '—',
      sort: (r) => r.zone ?? '',
      csv: (r) => r.zone ?? '',
    },
    {
      key: 'trips',
      header: tw('riders.trips'),
      cell: (r) => r.trips,
      sort: (r) => r.trips,
      csv: (r) => String(r.trips),
      align: 'end',
    },
    {
      key: 'rating',
      header: tw('riders.rating'),
      cell: (r) => (r.rating !== null ? `${r.rating.toFixed(1)} ★` : '—'),
      sort: (r) => r.rating ?? 0,
      csv: (r) => (r.rating !== null ? r.rating.toFixed(1) : ''),
      align: 'end',
    },
    {
      key: 'cash',
      header: tw('riders.cash'),
      cell: (r) => rs(r.cashHeld),
      sort: (r) => r.cashHeld,
      csv: (r) => String(r.cashHeld / 100),
      align: 'end',
    },
    {
      key: 'status',
      header: tw('riders.status'),
      cell: (r) => <StatusPill tone={STATUS_TONE[r.status]} label={t(`status.${r.status}`)} />,
      csv: (r) => t(`status.${r.status}`),
    },
  ];

  return (
    <AdminPage
      access="riders"
      title={tw('nav.riders')}
      subtitle={tw('riders.subtitle', { active: active.data?.items.length ?? 0, pending })}
    >
      <div role="tablist" className="flex flex-wrap gap-2">
        {TABS.map((key) => (
          <Chip
            key={key}
            label={
              key === 'applications' ? t('tab.applications', { count: pending }) : t(`tab.${key}`)
            }
            selected={tab === key}
            onPress={() => {
              setTab(key);
              setSelected(null);
            }}
          />
        ))}
      </div>
      {!list.data ? (
        <LoadingBlocks rows={3} height={60} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3.5 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <DataTable
            caption={tw('nav.riders')}
            rows={items}
            columns={columns}
            rowKey={(r) => r.id}
            exportName={`dhulai-riders-${tab}`}
            selected={current?.id}
            onRowClick={(r) => setSelected(r.id)}
          />
          <Panel>
            {current ? (
              <RiderReview key={current.id} riderId={current.id} />
            ) : (
              <Text tone="muted">{t(`empty.${tab}`)}</Text>
            )}
          </Panel>
        </div>
      )}
    </AdminPage>
  );
}
