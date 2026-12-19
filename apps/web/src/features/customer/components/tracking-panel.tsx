'use client';

import { useTracking } from '@dhulai/api-client';
import { Avatar, StatusPill, Text } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { LiveMap } from './live-map';
import { LoadingBlocks } from '@/components/query-state';

/** Out for delivery: live map, ETA, rider and the 4-digit handover code (prototype `track`). */
export function TrackingPanel({ orderId }: { orderId: string }) {
  const t = useTranslations();
  const tracking = useTracking(orderId);
  const data = tracking.data;
  if (!data) return <LoadingBlocks rows={1} height={360} />;
  const arrived = data.progress >= 1;
  const name = data.rider.name.split(' ')[0] ?? '';
  return (
    <section aria-label={t('tracking.outForDelivery')} className="flex flex-col gap-3">
      <LiveMap tracking={data} />
      <div className="glass-card flex flex-col gap-4 rounded-[28px] border border-rim bg-card p-5">
        <div className="flex items-start justify-between gap-3">
          <div aria-live="polite" className="flex flex-col">
            <Text variant="caption" tone="muted">
              {arrived ? t('tracking.arrived') : t('tracking.outForDelivery')}
            </Text>
            <Text variant="heading">
              {arrived
                ? t('tracking.atDoor', { name })
                : t('tracking.arrivingIn', { minutes: Math.max(1, data.etaMinutes) })}
            </Text>
          </div>
          <StatusPill label={t('status.live')} tone="live" />
        </div>
        <div className="flex items-center gap-3">
          <Avatar name={data.rider.name} />
          <span className="flex flex-1 flex-col">
            <Text weight={700}>{data.rider.name}</Text>
            <Text variant="caption" tone="muted">
              {t('tracking.rating', {
                rating: data.rider.rating.toFixed(1),
                vehicle: data.rider.vehicle,
              })}
            </Text>
          </span>
        </div>
        <div className="flex items-center justify-between rounded-2xl bg-tint-1 px-4 py-3">
          <Text weight={600}>{t('tracking.code')}</Text>
          <span className="font-display text-[26px] font-bold tracking-[0.3em] text-primary tabular-nums">
            {data.deliveryCode}
          </span>
        </div>
      </div>
    </section>
  );
}
