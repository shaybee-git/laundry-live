'use client';

import { useAdminCustomers, useBlockCustomer } from '@dhulai/api-client';
import type { AdminCustomerRow, CustomerSegment } from '@dhulai/contracts';
import { Avatar, Button, Chip, StatusPill, Text, TextField, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { date, rs } from '@/lib/format';
import { AdminPage } from '../components/admin-page';
import { type Column, DataTable } from '../components/data-table';
import { Drawer } from '../components/drawer';

const SEGMENTS: readonly CustomerSegment[] = ['new', 'loyal', 'high_value', 'at_risk'];
const SEG_TONE = { new: 'info', loyal: 'success', high_value: 'live', at_risk: 'warning' } as const;

function Profile({ c, onDone }: { c: AdminCustomerRow; onDone: () => void }) {
  const t = useTranslations('web.admin.customers');
  const toast = useToast();
  const block = useBlockCustomer();
  const [reason, setReason] = useState('');
  const toggle = () =>
    block.mutate(
      {
        customerId: c.id,
        input: c.blocked ? { blocked: false } : { blocked: true, reason: reason.trim() },
      },
      {
        onSuccess: () => {
          toast.show(t(c.blocked ? 'unblockedToast' : 'blockedToast', { name: c.name }));
          onDone();
        },
      },
    );
  return (
    <>
      <div className="flex items-center gap-4">
        <Avatar name={c.name} size={56} />
        <span className="flex flex-col gap-1">
          <Text variant="heading">{c.name}</Text>
          <Text variant="caption" tone="muted">{`${c.phoneMasked} · ${c.area}`}</Text>
          <span className="flex gap-2">
            <StatusPill tone={SEG_TONE[c.segment]} label={t(`seg.${c.segment}`)} />
            {c.blocked ? <StatusPill tone="danger" label={t('blocked')} /> : null}
          </span>
        </span>
      </div>
      <dl className="m-0 grid grid-cols-2 gap-3 rounded-[22px] border border-rim bg-card p-4">
        {[
          [t('orders'), String(c.orders)],
          [t('spent'), rs(c.spent)],
          [t('lastOrder'), c.lastOrderAt ? date(c.lastOrderAt) : t('never')],
          [t('wallet'), rs(c.walletBalance)],
        ].map(([label, value]) => (
          <div key={label} className="flex flex-col">
            <dt className="text-caption text-muted">{label}</dt>
            <dd className="m-0 font-semibold text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      {c.blocked ? (
        <Button
          title={t('unblock')}
          variant="secondary"
          fullWidth
          loading={block.isPending}
          onPress={toggle}
        />
      ) : (
        <>
          <TextField
            label={t('blockReason')}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={200}
          />
          <Button
            title={t('block')}
            icon="ban"
            variant="secondary"
            fullWidth
            disabled={reason.trim().length < 3}
            loading={block.isPending}
            onPress={toggle}
          />
        </>
      )}
    </>
  );
}

/** Customers: segments, spend and a profile drawer with block / unblock (audited). */
export function CustomersScreen() {
  const t = useTranslations('web.admin.customers');
  const tw = useTranslations('web.admin');
  const customers = useAdminCustomers();
  const [segment, setSegment] = useState<CustomerSegment | 'all'>('all');
  const [openId, setOpenId] = useState<string | null>(null);
  const d = customers.data;
  const rows = (d?.items ?? []).filter((c) => segment === 'all' || c.segment === segment);
  const open = d?.items.find((c) => c.id === openId) ?? null;
  const columns: Column<AdminCustomerRow>[] = [
    {
      key: 'name',
      header: t('name'),
      cell: (c) => <b className={c.blocked ? 'line-through opacity-60' : ''}>{c.name}</b>,
      sort: (c) => c.name,
      csv: (c) => c.name,
    },
    { key: 'phone', header: t('phone'), cell: (c) => c.phoneMasked, csv: (c) => c.phoneMasked },
    {
      key: 'area',
      header: t('area'),
      cell: (c) => c.area,
      sort: (c) => c.area,
      csv: (c) => c.area,
    },
    {
      key: 'orders',
      header: t('orders'),
      cell: (c) => c.orders,
      sort: (c) => c.orders,
      csv: (c) => String(c.orders),
      align: 'end',
    },
    {
      key: 'spent',
      header: t('spent'),
      cell: (c) => rs(c.spent),
      sort: (c) => c.spent,
      csv: (c) => String(c.spent / 100),
      align: 'end',
    },
    {
      key: 'last',
      header: t('lastOrder'),
      cell: (c) => (c.lastOrderAt ? date(c.lastOrderAt) : '—'),
      sort: (c) => c.lastOrderAt ?? '',
      csv: (c) => c.lastOrderAt ?? '',
    },
    {
      key: 'segment',
      header: t('segment'),
      cell: (c) => <StatusPill tone={SEG_TONE[c.segment]} label={t(`seg.${c.segment}`)} />,
      sort: (c) => c.segment,
      csv: (c) => t(`seg.${c.segment}`),
    },
  ];
  return (
    <AdminPage
      access="customers"
      title={tw('nav.customers')}
      subtitle={d ? t('subtitle', { count: d.items.length }) : undefined}
    >
      {!d ? (
        <LoadingBlocks rows={4} height={56} />
      ) : (
        <DataTable
          caption={tw('nav.customers')}
          rows={rows}
          columns={columns}
          rowKey={(c) => c.id}
          exportName="dhulai-customers"
          selected={openId}
          onRowClick={(c) => setOpenId(c.id)}
          toolbar={
            <>
              <Chip
                label={tw('table.all')}
                selected={segment === 'all'}
                onPress={() => setSegment('all')}
              />
              {SEGMENTS.map((s) => (
                <Chip
                  key={s}
                  label={`${t(`seg.${s}`)} · ${d.counts[s] ?? 0}`}
                  selected={segment === s}
                  onPress={() => setSegment(s)}
                />
              ))}
            </>
          }
        />
      )}
      <Drawer title={t('profile')} open={open !== null} onClose={() => setOpenId(null)}>
        {open ? (
          <Profile key={`${open.id}-${open.blocked}`} c={open} onDone={() => undefined} />
        ) : null}
      </Drawer>
    </AdminPage>
  );
}
