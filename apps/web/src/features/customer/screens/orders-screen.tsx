'use client';

import { useOrders, useReorder } from '@dhulai/api-client';
import type { OrderSummary } from '@dhulai/contracts';
import { Button, EmptyState, SegmentedControl, StatusPill, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { isAwaitingPickup, statusTone } from '@/lib/order-status';
import { useFormat } from '@/lib/use-format';
import { PageTitle } from '../components/page-title';
import { QueryState } from '../components/query-state';

type Tab = 'active' | 'past';

function ActiveCard({ order }: { order: OrderSummary }) {
  const t = useTranslations();
  const f = useFormat();
  const status = t(`orderStatus.${order.status}`);
  const live = order.etaMinutes !== null;
  const detail = live
    ? order.etaMinutes === 0
      ? `${t('tracking.arrived')} · ${f.pieces(order.pieces)}`
      : t('ordersScreen.arriving', {
          minutes: order.etaMinutes ?? 0,
          pieces: f.pieces(order.pieces),
        })
    : isAwaitingPickup(order.status)
      ? t('ordersScreen.pickupWhen', {
          when: f.dayWindow(order.pickup),
          pieces: f.pieces(order.pieces),
        })
      : t('ordersScreen.inProgress', { status, pieces: f.pieces(order.pieces) });
  return (
    <Link
      href={ROUTES.order(order.id)}
      className={`glass-card flex flex-col gap-3 rounded-[24px] border border-rim bg-card p-4 ${live ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
    >
      <span className="flex items-center justify-between gap-2">
        <Text variant="label">{order.number}</Text>
        <StatusPill label={status} tone={statusTone(order.status)} />
      </span>
      <span
        role="progressbar"
        aria-label={status}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(order.progress * 100)}
        className="h-1.5 overflow-hidden rounded-full bg-soft"
      >
        <span
          className="block h-full rounded-full bg-primary"
          style={{ width: `${order.progress * 100}%` }}
        />
      </span>
      <span className="flex items-center justify-between gap-3">
        <Text variant="caption" tone="muted" className="truncate">
          {detail}
        </Text>
        <Text variant="caption" weight={700}>
          {f.money(order.total)}
        </Text>
      </span>
    </Link>
  );
}

function PastCard({ order }: { order: OrderSummary }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const router = useRouter();
  const reorder = useReorder();
  return (
    <div className="glass-card flex flex-col gap-3 rounded-[24px] border border-rim bg-card p-4">
      <Link href={ROUTES.order(order.id)} className="flex flex-col gap-1">
        <span className="flex items-center justify-between gap-2">
          <Text variant="label">{order.number}</Text>
          <StatusPill label={t(`orderStatus.${order.status}`)} tone={statusTone(order.status)} />
        </span>
        <Text variant="caption" tone="muted">
          {`${f.dayMonth(order.deliveredAt ?? order.placedAt)} · ${order.summary}`}
        </Text>
      </Link>
      <span className="flex items-center justify-between gap-3">
        <Button
          title={t('ordersScreen.reorder')}
          variant="secondary"
          small
          loading={reorder.isPending}
          onPress={() =>
            reorder.mutate(order.id, {
              onSuccess: () => {
                toast.show(t('home.reordered'));
                router.push(ROUTES.basket);
              },
            })
          }
        />
        <Text variant="caption" weight={700}>
          {f.money(order.total)}
        </Text>
      </span>
    </div>
  );
}

/** Orders (prototype `orders`): Active and Past. */
export function OrdersScreen() {
  const t = useTranslations('ordersScreen');
  const [tab, setTab] = useState<Tab>('active');
  const active = useOrders('active');
  const past = useOrders('past');
  const count = active.data?.items.length ?? 0;
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5">
      <PageTitle>{t('title')}</PageTitle>
      <SegmentedControl<Tab>
        accessibilityLabel={t('tabs')}
        value={tab}
        onChange={setTab}
        options={[
          { value: 'active', label: count ? t('active', { count }) : t('activeEmpty') },
          { value: 'past', label: t('past') },
        ]}
      />
      {tab === 'active' ? (
        <QueryState query={active}>
          {(list) =>
            list.items.length ? (
              <div className="flex flex-col gap-3">
                {list.items.map((o) => (
                  <ActiveCard key={o.id} order={o} />
                ))}
              </div>
            ) : (
              <EmptyState title={t('noActive')} body={t('noActiveBody')} />
            )
          }
        </QueryState>
      ) : (
        <QueryState query={past}>
          {(list) =>
            list.items.length ? (
              <div className="grid gap-3 sm:grid-cols-2">
                {list.items.map((o) => (
                  <PastCard key={o.id} order={o} />
                ))}
              </div>
            ) : (
              <EmptyState title={t('noPast')} />
            )
          }
        </QueryState>
      )}
    </div>
  );
}
