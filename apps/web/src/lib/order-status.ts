import type { OrderStatus } from '@dhulai/contracts';

type Tone = 'success' | 'warning' | 'info' | 'danger' | 'live';

/** Pill colour for each order status, as the prototype uses them (same as the apps). */
export function statusTone(status: OrderStatus): Tone {
  switch (status) {
    case 'OUT_FOR_DELIVERY':
    case 'PICKUP_EN_ROUTE':
      return 'live';
    case 'DELIVERED':
      return 'success';
    case 'PLACED':
    case 'RIDER_ASSIGNED':
    case 'ON_HOLD':
      return 'warning';
    case 'CANCELLED':
    case 'PICKUP_FAILED':
    case 'DELIVERY_FAILED':
    case 'REFUNDED':
      return 'danger';
    default:
      return 'info';
  }
}

/** Statuses before the rider has collected the clothes. */
export const isAwaitingPickup = (status: OrderStatus) =>
  status === 'PLACED' || status === 'RIDER_ASSIGNED' || status === 'PICKUP_EN_ROUTE';
