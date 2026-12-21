'use client';

import { useAdminOrders, useAutoAssign } from '@dhulai/api-client';
import { type AdminOrderFilter, type AdminOrderRow } from '@dhulai/contracts';
import { Button, Chip, StatusPill, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { rs, windowLabel } from '@/lib/format';
import { AdminPage } from '../components/admin-page';
import { AssignPanel } from '../components/assign-panel';
import { type Column, DataTable } from '../components/data-table';
import { Drawer } from '../components/drawer';

const FILTERS: readonly AdminOrderFilter[] = ['unassigned', 'late', 'pickup', 'out'];
const TONE = { unassigned: 'warning', late: 'danger', pickup: 'info', out: 'live' } as const;
type Filter = AdminOrderFilter | 'all';

/** Orders (prototype `w-admin` table, `a-orders`): filters, search, sortable table, detail drawer. */
export function AdminOrdersScreen() {
  const t = useTranslations('admin.orders');
  const tw = useTranslations('web.admin');
  const toast = useToast();
  const q = (useSearchParams().get('q') ?? '').trim().toLowerCase();
  const [filter, setFilter] = useState<Filter>('all');
  const [open, setOpen] = useState<AdminOrderRow | null>(null);
  const lists = {
    unassigned: useAdminOrders('unassigned'),
    late: useAdminOrders('late'),
    pickup: useAdminOrders('pickup'),
    out: useAdminOrders('out'),
  };
  const autoAssign = useAutoAssign();
  const counts = lists.unassigned.data?.counts;
  const loaded = FILTERS.every((f) => lists[f].data);

  const rows: AdminOrderRow[] = (
    filter === 'all'
      ? FILTERS.flatMap((f) => lists[f].data?.items ?? [])
      : (lists[filter].data?.items ?? [])
  ).filter(
    (o, i, all) =>
      all.findIndex((x) => x.id === o.id) === i &&
      (!q || `${o.number} ${o.customerName} ${o.area}`.toLowerCase().includes(q)),
  );
  const status = (o: AdminOrderRow) => (o.filter ? t(`status.${o.filter}`) : '—');
  const columns: Column<AdminOrderRow>[] = [
    {
      key: 'number',
      header: tw('orders.order'),
      cell: (o) => <b>{o.number}</b>,
      sort: (o) => o.number,
      csv: (o) => o.number,
    },
    {
      key: 'customer',
      header: tw('orders.customer'),
      cell: (o) => o.customerName,
      sort: (o) => o.customerName,
      csv: (o) => o.customerName,
    },
    {
      key: 'area',
      header: tw('orders.area'),
      cell: (o) => o.area,
      sort: (o) => o.area,
      csv: (o) => o.area,
    },
    {
      key: 'slot',
      header: tw('orders.slot'),
      cell: (o) => windowLabel(o.window.start, o.window.end),
      sort: (o) => o.window.start,
      csv: (o) => windowLabel(o.window.start, o.window.end),
    },
    {
      key: 'payment',
      header: tw('orders.payment'),
      cell: (o) => o.paymentLabel,
      csv: (o) => o.paymentLabel,
    },
    {
      key: 'status',
      header: tw('orders.status'),
      cell: (o) =>
        o.filter ? (
          <StatusPill
            tone={TONE[o.filter]}
            label={o.lateMinutes !== null ? t('late', { minutes: o.lateMinutes }) : status(o)}
          />
        ) : (
          '—'
        ),
      sort: (o) => o.filter ?? '',
      csv: status,
    },
    {
      key: 'rider',
      header: tw('orders.rider'),
      cell: (o) => o.riderName ?? <span className="text-muted">{tw('orders.noRider')}</span>,
      csv: (o) => o.riderName ?? '',
    },
    {
      key: 'total',
      header: tw('orders.total'),
      cell: (o) => <b>{rs(o.total)}</b>,
      sort: (o) => o.total,
      csv: (o) => String(o.total / 100),
      align: 'end',
    },
  ];

  const unassigned = counts?.unassigned ?? 0;
  return (
    <AdminPage
      access="orders"
      title={tw('nav.orders')}
      subtitle={
        counts ? tw('orders.subtitle', { count: unassigned + (counts.late ?? 0) }) : undefined
      }
      actions={
        unassigned > 0 ? (
          <span className="hidden sm:block">
            <Button
              title={t('autoAssign', { count: unassigned })}
              icon="sparkle"
              small
              loading={autoAssign.isPending}
              onPress={() =>
                autoAssign.mutate(undefined, {
                  onSuccess: (r) => toast.show(t('assigned', { count: r.assigned })),
                })
              }
              testID="auto-assign"
            />
          </span>
        ) : null
      }
    >
      {!loaded ? (
        <LoadingBlocks rows={4} height={56} />
      ) : (
        <DataTable
          caption={tw('nav.orders')}
          rows={rows}
          columns={columns}
          rowKey={(o) => o.id}
          exportName="dhulai-orders"
          selected={open?.id}
          onRowClick={setOpen}
          toolbar={
            <>
              <Chip
                label={tw('table.all')}
                selected={filter === 'all'}
                onPress={() => setFilter('all')}
              />
              {FILTERS.map((f) => (
                <Chip
                  key={f}
                  label={t('chip', { filter: t(`filter.${f}`), count: counts?.[f] ?? 0 })}
                  selected={filter === f}
                  onPress={() => setFilter(f)}
                />
              ))}
            </>
          }
        />
      )}
      <Drawer
        title={open ? tw('orders.drawer', { number: open.number }) : ''}
        open={open !== null}
        onClose={() => setOpen(null)}
      >
        {open ? (
          <>
            <dl className="m-0 grid grid-cols-2 gap-3 rounded-[22px] border border-rim bg-card p-4">
              {[
                [tw('orders.customer'), open.customerName],
                [tw('orders.area'), open.area],
                [tw('orders.slot'), windowLabel(open.window.start, open.window.end)],
                [tw('orders.pieces'), t('pcs', { count: open.pieces })],
                [tw('orders.payment'), open.paymentLabel],
                [tw('orders.total'), rs(open.total)],
                [tw('orders.status'), status(open)],
                [tw('orders.rider'), open.riderName ?? tw('orders.noRider')],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col">
                  <dt className="text-caption text-muted">{label}</dt>
                  <dd className="m-0 font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </dl>
            {open.filter === 'unassigned' ? (
              <>
                <Text variant="label">{tw('orders.assignRider')}</Text>
                <AssignPanel orderId={open.id} onAssigned={() => setOpen(null)} />
              </>
            ) : null}
          </>
        ) : null}
      </Drawer>
    </AdminPage>
  );
}
