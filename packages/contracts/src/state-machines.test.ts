import { describe, expect, it } from 'vitest';
import { OrderStatus } from './orders/order-status';
import { canTransitionQuote } from './custom-items/quote-status';
import { transitionRecordSchema } from './common/transition-record';
import { canTransitionAccount, canTransitionRiderApplication } from './riders/rider-status';

describe('custom item quotes', () => {
  it('follows QUOTE_PENDING → QUOTED → ACCEPTED | DECLINED', () => {
    expect(canTransitionQuote('QUOTE_PENDING', 'QUOTED')).toBe(true);
    expect(canTransitionQuote('QUOTED', 'ACCEPTED')).toBe(true);
    expect(canTransitionQuote('QUOTED', 'DECLINED')).toBe(true);
    expect(canTransitionQuote('QUOTE_PENDING', 'ACCEPTED')).toBe(false);
    expect(canTransitionQuote('ACCEPTED', 'DECLINED')).toBe(false);
  });
});

describe('riders', () => {
  it('approves or declines pending applications only', () => {
    expect(canTransitionRiderApplication('PENDING', 'APPROVED')).toBe(true);
    expect(canTransitionRiderApplication('PENDING', 'DECLINED')).toBe(true);
    expect(canTransitionRiderApplication('DECLINED', 'APPROVED')).toBe(false);
  });

  it('switches accounts between ACTIVE and BANNED', () => {
    expect(canTransitionAccount('ACTIVE', 'BANNED')).toBe(true);
    expect(canTransitionAccount('BANNED', 'ACTIVE')).toBe(true);
  });
});

describe('transition records', () => {
  const OrderTransition = transitionRecordSchema(OrderStatus);
  const valid = {
    from: 'PICKUP_EN_ROUTE',
    to: 'PICKED_UP',
    actorId: '01JF0000000000000000000000',
    actorRole: 'RIDER',
    at: '2026-12-13T10:15:00+05:00',
    location: { lat: 31.5204, lng: 74.3587 },
  };

  it('accepts a complete record', () => {
    expect(OrderTransition.safeParse(valid).success).toBe(true);
  });

  it('rejects unknown fields and bad coordinates', () => {
    expect(OrderTransition.safeParse({ ...valid, price: 1 }).success).toBe(false);
    expect(OrderTransition.safeParse({ ...valid, location: { lat: 120, lng: 0 } }).success).toBe(
      false,
    );
  });
});
