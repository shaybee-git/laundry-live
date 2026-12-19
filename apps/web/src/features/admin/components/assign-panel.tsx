'use client';

import { useAssignRider, useDispatch } from '@dhulai/api-client';
import { Avatar, Button, Icon, Radio, Text, useToast } from '@dhulai/ui-web';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { MapDrawing } from '@/components/map-drawing';
import { LoadingBlocks } from '@/components/query-state';

/** Riders near an unassigned order on the map, nearest first (prototype `a-assign`). */
export function AssignPanel({ orderId, onAssigned }: { orderId: string; onAssigned?: () => void }) {
  const t = useTranslations('admin.assign');
  const toast = useToast();
  const dispatch = useDispatch(orderId);
  const assign = useAssignRider();
  const [pick, setPick] = useState(0);
  const d = dispatch.data;
  if (!d) return <LoadingBlocks rows={2} height={120} />;
  const chosen = d.candidates[pick];
  return (
    <div className="flex flex-col gap-3">
      <div
        role="img"
        aria-label={t('map')}
        className="relative h-[260px] overflow-hidden rounded-[22px]"
      >
        <MapDrawing offset={{ x: -120, y: -260 }} />
        <span
          className="absolute flex size-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#F59E0B] text-white shadow-[0_0_0_4px_#FFFFFF]"
          style={{ left: `${d.orderPoint[0] * 100}%`, top: `${d.orderPoint[1] * 100}%` }}
        >
          <Icon name="bag" size="s" />
        </span>
        {d.candidates.map((c, i) => (
          <span
            key={c.riderId}
            className={`absolute flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-display text-[13px] font-bold shadow-[0_0_0_3px_#FFFFFF] ${i === pick ? 'bg-[#315CF5] text-white' : 'bg-[#172554] text-white'}`}
            style={{ left: `${c.point[0] * 100}%`, top: `${c.point[1] * 100}%` }}
          >
            {c.initials}
          </span>
        ))}
      </div>
      {d.candidates.length === 0 ? (
        <Text tone="muted">{t('none')}</Text>
      ) : (
        <div
          role="radiogroup"
          aria-label={t('title', { number: d.order.number })}
          className="flex flex-col gap-2"
        >
          {d.candidates.map((c, i) => (
            <label
              key={c.riderId}
              className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-[18px] border border-rim bg-card px-3 ${i === pick ? 'shadow-[inset_0_0_0_2px_var(--dh-primary)]' : ''}`}
            >
              <Avatar name={c.name} size={40} />
              <span className="flex flex-1 flex-col">
                <Text weight={700}>{c.name}</Text>
                <Text variant="caption" tone="muted">
                  {t('candidate', {
                    km: c.distanceKm.toFixed(1),
                    load: t(`load.${c.load}`, { count: c.queued }),
                    rating: c.rating.toFixed(1),
                  })}
                </Text>
              </span>
              <Radio selected={i === pick} accessibilityLabel={c.name} onPress={() => setPick(i)} />
            </label>
          ))}
        </div>
      )}
      {chosen ? (
        <Button
          title={t('assign', { name: chosen.name.split(' ')[0] ?? chosen.name })}
          fullWidth
          loading={assign.isPending}
          onPress={() =>
            assign.mutate(
              { orderId, riderId: chosen.riderId },
              {
                onSuccess: () => {
                  toast.show(t('done'));
                  onAssigned?.();
                },
              },
            )
          }
          testID="assign-rider"
        />
      ) : null}
    </div>
  );
}
