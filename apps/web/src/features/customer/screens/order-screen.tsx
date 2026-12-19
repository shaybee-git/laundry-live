'use client';

import { useCancelOrder, useCatalog, useOrder } from '@dhulai/api-client';
import type { OrderDetail } from '@dhulai/contracts';
import { BottomSheet, Button, Icon, StatusPill, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ROUTES } from '@/constants/routes';
import { statusTone } from '@/lib/order-status';
import { useFormat } from '@/lib/use-format';
import { OrderTimeline } from '../components/order-timeline';
import { QueryState } from '../components/query-state';
import { TrackingPanel } from '../components/tracking-panel';

function Row({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="flex justify-between gap-3 text-caption">
      <span className="text-muted">{label}</span>
      <span className={`tabular-nums ${good ? 'font-bold text-success-fg' : 'text-ink'}`}>
        {value}
      </span>
    </div>
  );
}

function Bill({ order }: { order: OrderDetail }) {
  const t = useTranslations();
  const f = useFormat();
  const catalog = useCatalog();
  const serviceName = (key: string) =>
    catalog.data?.services.find((s) => s.key === key)?.name ?? key;
  const { bill } = order;
  return (
    <div className="glass-card flex flex-col gap-2 rounded-[28px] border border-rim bg-card p-5">
      {order.lines.map((l, i) => (
        <Row
          key={`${l.name}-${l.service}-${i}`}
          label={t('orderDetail.line', {
            count: l.quantity,
            item: l.name,
            service: serviceName(l.service),
          })}
          value={f.money(l.lineTotal)}
        />
      ))}
      <span className="my-1 h-px bg-rim" />
      {bill.deliveryFee ? (
        <Row label={t('orderDetail.deliveryFee')} value={f.money(bill.deliveryFee)} />
      ) : null}
      {bill.expressFee ? (
        <Row label={t('basketScreen.express')} value={f.money(bill.expressFee)} />
      ) : null}
      {bill.discount && bill.promoCode ? (
        <Row
          label={t('basketScreen.promo', { code: bill.promoCode })}
          value={`– ${f.money(bill.discount)}`}
          good
        />
      ) : null}
      {bill.credit ? (
        <Row label={t('basketScreen.credit')} value={`– ${f.money(bill.credit)}`} good />
      ) : null}
      <div className="flex items-center justify-between">
        <Text weight={700}>
          {order.payment.paid ? t('orderDetail.paid') : t('orderDetail.due')}
        </Text>
        <Text variant="label" tabular>
          {f.money(bill.total)}
        </Text>
      </div>
    </div>
  );
}

/** One order: placed banner, live tracking when out for delivery, timeline, bill and cancel. */
export function OrderScreen() {
  const { id: orderId = '' } = useParams<{ id: string }>();
  const t = useTranslations();
  const toast = useToast();
  const placed = useSearchParams().get('placed') === '1';
  const order = useOrder(orderId);
  const cancel = useCancelOrder();
  const [cancelling, setCancelling] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col gap-5">
      <Link
        href={ROUTES.orders}
        className="flex min-h-11 items-center gap-1 self-start text-caption font-bold text-primary"
      >
        <Icon name="back" size="s" />
        {t('web.shop.backToOrders')}
      </Link>
      <QueryState query={order} rows={4}>
        {(data) => (
          <>
            {placed ? (
              <div
                role="status"
                className="flex items-center gap-3 rounded-[24px] bg-success-bg p-4 text-success-fg"
              >
                <Icon name="check" />
                <span className="flex flex-col">
                  <span className="font-bold">
                    {t('placed.badge', {
                      order: data.number,
                      state: data.payment.paid ? t('placed.paid') : t('placed.placed'),
                    })}
                  </span>
                  <span className="text-caption">{t('placed.body')}</span>
                </span>
              </div>
            ) : null}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="m-0 font-display text-[30px] font-bold text-ink">
                {t('orderDetail.title', { order: data.number })}
              </h1>
              <StatusPill label={t(`orderStatus.${data.status}`)} tone={statusTone(data.status)} />
            </div>
            {data.status === 'OUT_FOR_DELIVERY' ? <TrackingPanel orderId={data.id} /> : null}
            <div className="grid gap-5 md:grid-cols-2">
              <div className="glass-card rounded-[28px] border border-rim bg-card p-5">
                <OrderTimeline order={data} />
              </div>
              <div className="flex flex-col gap-3">
                <Bill order={data} />
                {data.canCancel ? (
                  <Button
                    title={t('orderDetail.cancel')}
                    variant="ghost"
                    onPress={() => setCancelling(true)}
                  />
                ) : null}
              </div>
            </div>
            <BottomSheet
              visible={cancelling}
              onClose={() => setCancelling(false)}
              title={t('orderDetail.cancelConfirm')}
            >
              <Text tone="muted">{t('orderDetail.cancelBody')}</Text>
              <Button
                title={t('orderDetail.cancelYes')}
                fullWidth
                loading={cancel.isPending}
                onPress={() =>
                  cancel.mutate(data.id, {
                    onSuccess: () => {
                      setCancelling(false);
                      toast.show(t('orderDetail.cancelled2'));
                    },
                    onError: () => toast.show(t('app.errorBody')),
                  })
                }
              />
              <Button
                title={t('orderDetail.cancelNo')}
                variant="secondary"
                fullWidth
                onPress={() => setCancelling(false)}
              />
            </BottomSheet>
          </>
        )}
      </QueryState>
    </div>
  );
}
