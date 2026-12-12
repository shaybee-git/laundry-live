import { describe, expect, it } from 'vitest';
import {
  InvalidTransitionError,
  ORDER_TRANSITIONS,
  assertOrderTransition,
  canTransitionOrder,
} from './order-state-machine';
import { ORDER_FLOW, OrderStatus, TERMINAL_ORDER_STATUSES } from './order-status';

describe('order state machine', () => {
  it('has a transition list for every status', () => {
    expect(Object.keys(ORDER_TRANSITIONS).sort()).toEqual([...OrderStatus.options].sort());
  });

  it('lets an order walk the main flow from DRAFT to DELIVERED', () => {
    for (let i = 0; i < ORDER_FLOW.length - 1; i++) {
      const from = ORDER_FLOW[i]!;
      const to = ORDER_FLOW[i + 1]!;
      expect(canTransitionOrder(from, to), `${from} → ${to}`).toBe(true);
    }
  });

  it('does not allow skipping or going backwards in the main flow', () => {
    expect(canTransitionOrder('PLACED', 'PICKED_UP')).toBe(false);
    expect(canTransitionOrder('DELIVERED', 'PLACED')).toBe(false);
    expect(canTransitionOrder('READY', 'WASHING')).toBe(false);
  });

  it('allows the documented shortcuts for ironing-only and wash-only orders', () => {
    expect(canTransitionOrder('AT_LAUNDRY', 'PRESSING')).toBe(true);
    expect(canTransitionOrder('WASHING', 'READY')).toBe(true);
  });

  it('allows cancelling only before pickup', () => {
    expect(canTransitionOrder('PICKUP_EN_ROUTE', 'CANCELLED')).toBe(true);
    expect(canTransitionOrder('PICKED_UP', 'CANCELLED')).toBe(false);
    expect(canTransitionOrder('OUT_FOR_DELIVERY', 'CANCELLED')).toBe(false);
  });

  it('only references known statuses and never leaves a terminal state', () => {
    for (const targets of Object.values(ORDER_TRANSITIONS)) {
      for (const target of targets) expect(OrderStatus.safeParse(target).success).toBe(true);
    }
    for (const terminal of TERMINAL_ORDER_STATUSES) {
      expect(ORDER_TRANSITIONS[terminal]).toEqual([]);
    }
  });

  it('throws InvalidTransitionError for a disallowed transition', () => {
    expect(() => assertOrderTransition('DELIVERED', 'WASHING')).toThrow(InvalidTransitionError);
    expect(() => assertOrderTransition('PLACED', 'RIDER_ASSIGNED')).not.toThrow();
  });

  it('rejects unknown status strings at the schema', () => {
    expect(OrderStatus.safeParse('SHIPPED').success).toBe(false);
  });
});
