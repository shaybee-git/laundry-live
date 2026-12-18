import { describe, expect, it } from 'vitest';
import { Basket, SetBasketItem, UpdateBasket } from './basket';
import { API_ROUTES, pathOf } from './routes';

describe('pathOf', () => {
  it('fills and encodes route params', () => {
    expect(pathOf(API_ROUTES.order, { orderId: '01J/ABC' })).toBe('/v1/orders/01J%2FABC');
    expect(pathOf(API_ROUTES.catalog)).toBe('/v1/catalog');
  });
});

describe('request schemas', () => {
  it('reject unknown fields, so a client cannot send its own prices', () => {
    const result = SetBasketItem.safeParse({
      itemId: '01JSHIRT0000',
      service: 'laundry',
      quantity: 2,
      unitPrice: 1,
    });
    expect(result.success).toBe(false);
  });

  it('normalise promo codes', () => {
    expect(UpdateBasket.parse({ promoCode: ' flat50 ' }).promoCode).toBe('FLAT50');
  });

  it('keep money in whole paisa', () => {
    const totals = {
      pieces: 1,
      subtotal: 8000.5,
      deliveryFee: 0,
      expressFee: 0,
      discount: 0,
      credit: 0,
      total: 8000,
    };
    expect(Basket.shape.totals.safeParse(totals).success).toBe(false);
  });
});
