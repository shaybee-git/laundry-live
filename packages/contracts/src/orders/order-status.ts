import { z } from 'zod';

/** Main order flow, in order (master prompt §5.6). */
export const ORDER_FLOW = [
  'DRAFT',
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
] as const;

/** States outside the main flow. */
export const ORDER_SIDE_STATES = [
  'CANCELLED',
  'PICKUP_FAILED',
  'DELIVERY_FAILED',
  'ON_HOLD',
  'REFUNDED',
] as const;

export const OrderStatus = z.enum([...ORDER_FLOW, ...ORDER_SIDE_STATES]);
export type OrderStatus = z.infer<typeof OrderStatus>;

/** States after which no further change is possible. */
export const TERMINAL_ORDER_STATUSES: readonly OrderStatus[] = ['REFUNDED'];
