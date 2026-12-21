import type { OrderDetail, OrderStatus } from '@dhulai/contracts';
import { Card, Timeline, type TimelineState, type TimelineStep } from '@dhulai/ui';
import { formatKarachiTime } from '@dhulai/utils';
import { useTranslations } from 'use-intl';
import { useFormat } from '@/lib/format';

/** Index of the step in progress for each status (5 = all done). */
function currentStep(status: OrderStatus): number {
  switch (status) {
    case 'DRAFT':
    case 'PLACED':
      return 1;
    case 'RIDER_ASSIGNED':
    case 'PICKUP_EN_ROUTE':
    case 'PICKUP_FAILED':
      return 2;
    case 'OUT_FOR_DELIVERY':
    case 'DELIVERY_FAILED':
      return 4;
    case 'DELIVERED':
    case 'REFUNDED':
      return 5;
    default:
      return 3;
  }
}

/** Readable order timeline (prototype `order`), replacing the old progress ring. */
export function OrderTimeline({ order }: { order: OrderDetail }) {
  const t = useTranslations();
  const f = useFormat();
  const placedAt = new Date(order.placedAt);
  const now = currentStep(order.status);
  const stateOf = (i: number): TimelineState =>
    i < now ? 'done' : i === now ? 'current' : 'upcoming';

  const steps: TimelineStep[] = [
    {
      key: 'placed',
      title: order.payment.paid ? t('orderDetail.placedPaid') : t('orderDetail.placed'),
      detail: t('orderDetail.placedDetail', {
        when: `${f.day(order.placedAt)}, ${formatKarachiTime(placedAt)}`,
        payment: order.payment.label,
      }),
      icon: 'check',
      state: stateOf(0),
    },
    {
      key: 'rider',
      title: order.rider ? t('orderDetail.riderAssigned') : t('orderDetail.riderPending'),
      detail: order.rider
        ? t('orderDetail.riderDetail', {
            name: order.rider.name,
            rating: order.rider.rating.toFixed(1),
          })
        : undefined,
      icon: order.rider ? 'check' : 'bike',
      state: stateOf(1),
    },
    {
      key: 'pickup',
      title: t('orderDetail.pickup'),
      detail: t('orderDetail.pickupDetail', {
        when: f.dayWindow(order.pickup),
        area: order.address.area,
      }),
      icon: now > 2 ? 'check' : 'clock',
      state: stateOf(2),
    },
    {
      key: 'washing',
      title: t('orderDetail.washing'),
      icon: now > 3 ? 'check' : 'wash',
      state: stateOf(3),
    },
    {
      key: 'delivery',
      title: t('orderDetail.delivery'),
      detail: f.dayWindow(order.delivery),
      icon: now > 4 ? 'check' : 'truck',
      state: stateOf(4),
    },
  ];

  if (order.status === 'CANCELLED') {
    return (
      <Card>
        <Timeline
          accessibilityLabel={t('orderDetail.cancelled')}
          steps={[
            steps[0]!,
            { key: 'cancelled', title: t('orderDetail.cancelled'), icon: 'x', state: 'current' },
          ]}
        />
      </Card>
    );
  }
  return (
    <Card>
      <Timeline accessibilityLabel={t(`orderStatus.${order.status}`)} steps={steps} />
    </Card>
  );
}
