import { ApiError, useRescheduleOrder, useSlots } from '@dhulai/api-client';
import { BottomSheet, Button, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { LoadingBlocks } from '@/components/query-state';
import { type SlotSelection, SlotPicker } from '@/features/slots';
import { useFormat } from '@/lib/format';

/** Move an order's pickup to another slot (same picker as checkout). */
export function RescheduleSheet({
  orderId,
  visible,
  onClose,
}: {
  orderId: string;
  visible: boolean;
  onClose: () => void;
}) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const slots = useSlots();
  const reschedule = useRescheduleOrder();
  const [day, setDay] = useState<string | null>(null);
  const [selected, setSelected] = useState<SlotSelection | null>(null);
  const calendar = slots.data;

  const confirm = () =>
    selected &&
    reschedule.mutate(
      { orderId, ...selected },
      {
        onSuccess: (order) => {
          onClose();
          toast.show(t('orderDetail.rescheduled', { when: f.dayWindow(order.pickup) }));
        },
        onError: (e) =>
          toast.show(
            e instanceof ApiError && e.code === 'SLOT_FULL'
              ? t('slots.slotFull')
              : t('app.errorBody'),
          ),
      },
    );

  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('orderDetail.reschedule')}>
      {calendar ? (
        <SlotPicker
          days={calendar.days}
          selected={selected}
          day={day ?? calendar.days[0]?.day ?? ''}
          onDayChange={setDay}
          onSelect={setSelected}
        />
      ) : (
        <LoadingBlocks rows={2} />
      )}
      <Button
        title={t('orderDetail.reschedule')}
        fullWidth
        disabled={!selected}
        loading={reschedule.isPending}
        onPress={confirm}
      />
    </BottomSheet>
  );
}
