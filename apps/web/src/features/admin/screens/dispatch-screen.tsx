'use client';

import { useAdminDashboard, useAdminOrders } from '@dhulai/api-client';
import { EmptyState, StatusPill, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { LoadingBlocks } from '@/components/query-state';
import { rs, windowLabel } from '@/lib/format';
import { AdminPage, Panel } from '../components/admin-page';
import { AssignPanel } from '../components/assign-panel';

/** Live dispatch (prototype `a-assign`, web size): waiting orders beside the rider map. */
export function DispatchScreen() {
  const t = useTranslations('admin');
  const tw = useTranslations('web.admin');
  const waiting = useAdminOrders('unassigned');
  const live = useAdminDashboard().data?.ridersLive ?? 0;
  const [chosen, setChosen] = useState<string | null>(null);
  const items = waiting.data?.items ?? [];
  const current = items.find((o) => o.id === chosen) ?? items[0];
  return (
    <AdminPage
      access="dispatch"
      title={tw('nav.dispatch')}
      subtitle={tw('dispatch.subtitle', { count: live })}
    >
      {!waiting.data ? (
        <LoadingBlocks rows={3} height={90} />
      ) : items.length === 0 ? (
        <EmptyState title={t('orders.emptyTitle')} body={tw('dispatch.none')} />
      ) : (
        <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <Panel title={tw('dispatch.waiting')}>
            <ul className="m-0 flex list-none flex-col gap-2 p-0">
              {items.map((o) => (
                <li key={o.id}>
                  <button
                    type="button"
                    onClick={() => setChosen(o.id)}
                    aria-pressed={o.id === current?.id}
                    className={`flex w-full flex-col gap-1 rounded-[18px] border border-rim p-3 text-start ${o.id === current?.id ? 'bg-tint-1 shadow-[inset_0_0_0_2px_var(--dh-primary)]' : 'bg-card'}`}
                  >
                    <span className="flex items-center justify-between gap-2">
                      <b className="text-ink">{o.number}</b>
                      <StatusPill tone="warning" label={t('orders.status.unassigned')} />
                    </span>
                    <Text
                      variant="caption"
                      tone="muted"
                    >{`${o.customerName} · ${o.area} · ${windowLabel(o.window.start, o.window.end)} · ${rs(o.total)}`}</Text>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
          {current ? (
            <Panel title={t('assign.title', { number: current.number })}>
              <AssignPanel
                key={current.id}
                orderId={current.id}
                onAssigned={() => setChosen(null)}
              />
            </Panel>
          ) : null}
        </div>
      )}
    </AdminPage>
  );
}
