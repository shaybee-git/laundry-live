import { type OrderStatus } from './order-status';

/**
 * Allowed order status transitions. The server is the only place that applies
 * them (with row locking); clients may use this table to decide what to show.
 *
 * The main flow and side states come from master prompt §5.6. Which side
 * states each step can reach is a Phase 1 proposal listed as an open question
 * in docs/DECISIONS.md; confirm it with the owner before Phase 7 enforces it.
 */
export const ORDER_TRANSITIONS: Readonly<Record<OrderStatus, readonly OrderStatus[]>> = {
  DRAFT: ['PLACED', 'CANCELLED'],
  PLACED: ['RIDER_ASSIGNED', 'CANCELLED', 'ON_HOLD'],
  RIDER_ASSIGNED: ['PICKUP_EN_ROUTE', 'CANCELLED', 'ON_HOLD'],
  PICKUP_EN_ROUTE: ['PICKED_UP', 'PICKUP_FAILED', 'CANCELLED', 'ON_HOLD'],
  PICKUP_FAILED: ['RIDER_ASSIGNED', 'CANCELLED'],
  PICKED_UP: ['AT_LAUNDRY', 'ON_HOLD'],
  // Ironing-only orders go straight to pressing.
  AT_LAUNDRY: ['WASHING', 'PRESSING', 'ON_HOLD'],
  // Wash-and-fold orders skip pressing.
  WASHING: ['PRESSING', 'READY', 'ON_HOLD'],
  PRESSING: ['READY', 'ON_HOLD'],
  READY: ['COLLECT_EN_ROUTE', 'ON_HOLD'],
  COLLECT_EN_ROUTE: ['OUT_FOR_DELIVERY', 'ON_HOLD'],
  OUT_FOR_DELIVERY: ['DELIVERED', 'DELIVERY_FAILED'],
  DELIVERY_FAILED: ['OUT_FOR_DELIVERY', 'ON_HOLD'],
  // A damage claim within 48 h can put a delivered order on hold or refund it.
  DELIVERED: ['ON_HOLD', 'REFUNDED'],
  // Resuming returns the order to the step it was on (kept in the transition log).
  ON_HOLD: [
    'PLACED',
    'RIDER_ASSIGNED',
    'PICKUP_EN_ROUTE',
    'PICKED_UP',
    'AT_LAUNDRY',
    'WASHING',
    'PRESSING',
    'READY',
    'COLLECT_EN_ROUTE',
    'OUT_FOR_DELIVERY',
    'DELIVERED',
    'CANCELLED',
    'REFUNDED',
  ],
  CANCELLED: ['REFUNDED'],
  REFUNDED: [],
};

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

/** Statuses where cancelling is free (until the rider is en route, §5.5). */
export const FREE_CANCELLATION_STATUSES: readonly OrderStatus[] = [
  'DRAFT',
  'PLACED',
  'RIDER_ASSIGNED',
];

export class InvalidTransitionError extends Error {
  constructor(
    readonly machine: string,
    readonly from: string,
    readonly to: string,
  ) {
    super(`${machine}: transition ${from} → ${to} is not allowed`);
    this.name = 'InvalidTransitionError';
  }
}

/** Throws `InvalidTransitionError` when the transition is not allowed. */
export function assertOrderTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransitionOrder(from, to)) throw new InvalidTransitionError('order', from, to);
}
