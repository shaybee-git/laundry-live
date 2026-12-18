import { API_ROUTES, Basket, OrderDetail, OrderList, Promo, pathOf } from '@dhulai/contracts';
import { beforeEach, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { priceBasket } from './db/pricing';
import { itemId } from './db/seed';
import { seedId } from './lib/ids';
import { MOCK_ORIGIN, MOCK_SESSION } from './lib/http';
import { mockFetch, resetMockState, setMockOptions } from './index';

const AUTH = { authorization: `Bearer ${MOCK_SESSION}` };

async function call(path: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('content-type', 'application/json');
  const response = await mockFetch(`${MOCK_ORIGIN}${path}`, { ...init, headers });
  return { status: response.status, body: (await response.json()) as unknown };
}

beforeEach(() => {
  resetMockState();
  setMockOptions({ latency: { min: 0, max: 0 }, failureRate: 0 });
});

describe('pricing (master prompt §5.5)', () => {
  const line = (lineTotal: number) => ({ service: 'laundry' as const, quantity: 1, lineTotal });
  const base = { promoCode: null, express: false, useCredit: false, availableCredit: 0 };

  it('charges Rs 150 delivery under Rs 1,000 and nothing from Rs 1,000', () => {
    expect(priceBasket({ ...base, lines: [line(99_900)] }).deliveryFee).toBe(15_000);
    expect(priceBasket({ ...base, lines: [line(100_000)] }).deliveryFee).toBe(0);
  });

  it('adds Rs 150 for express', () => {
    expect(priceBasket({ ...base, express: true, lines: [line(120_000)] }).total).toBe(135_000);
  });

  it('caps SAVE10 at Rs 300 and never goes below zero', () => {
    expect(priceBasket({ ...base, promoCode: 'SAVE10', lines: [line(500_000)] }).discount).toBe(
      30_000,
    );
    const tiny = priceBasket({
      ...base,
      promoCode: 'FLAT50',
      useCredit: true,
      availableCredit: 50_000,
      lines: [line(1_000)],
    });
    expect(tiny.total).toBe(0);
  });

  it('prices the seeded basket like the prototype (Rs 1,040 − Rs 50 − Rs 120)', async () => {
    const { body } = await call(API_ROUTES.basket);
    const basket = Basket.parse(body);
    expect(basket.totals).toMatchObject({
      pieces: 8,
      subtotal: 104_000,
      deliveryFee: 0,
      discount: 5_000,
      credit: 12_000,
      total: 87_000,
    });
  });
});

describe('basket', () => {
  it('rejects a client-sent price', async () => {
    const { status } = await call(API_ROUTES.basketItems, {
      method: 'PUT',
      body: JSON.stringify({
        itemId: itemId('shirt'),
        service: 'laundry',
        quantity: 3,
        unitPrice: 1,
      }),
    });
    expect(status).toBe(400);
  });

  it('updates a quantity and reprices on the server', async () => {
    const { body } = await call(API_ROUTES.basketItems, {
      method: 'PUT',
      body: JSON.stringify({ itemId: itemId('shirt'), service: 'laundry', quantity: 5 }),
    });
    expect(Basket.parse(body).totals.subtotal).toBe(128_000);
  });

  it('refuses a promo the account is not eligible for', async () => {
    const promos = z.array(Promo).parse((await call(API_ROUTES.promos)).body);
    expect(promos[0]?.bestValue).toBe(true);
    expect(promos.find((p) => p.code === 'FIRSTFREE')?.eligible).toBe(false);
    const { status } = await call(API_ROUTES.basket, {
      method: 'PATCH',
      body: JSON.stringify({ promoCode: 'firstfree' }),
    });
    expect(status).toBe(422);
  });
});

describe('auth', () => {
  it('never returns the code and checks it on the server', async () => {
    const sent = await call(API_ROUTES.requestOtp, {
      method: 'POST',
      body: JSON.stringify({ phone: '+923001234567' }),
    });
    expect(JSON.stringify(sent.body)).not.toContain('4821');
    const wrong = await call(API_ROUTES.verifyOtp, {
      method: 'POST',
      body: JSON.stringify({ phone: '+923001234567', code: '1111' }),
    });
    expect(wrong.status).toBe(400);
    const right = await call(API_ROUTES.verifyOtp, {
      method: 'POST',
      body: JSON.stringify({ phone: '+923001234567', code: '4821' }),
    });
    expect(right.status).toBe(200);
  });

  it('keeps private routes behind a session', async () => {
    expect((await call(`${API_ROUTES.orders}?state=active`)).status).toBe(401);
    const { body } = await call(`${API_ROUTES.orders}?state=active`, { headers: AUTH });
    expect(OrderList.parse(body).items.map((o) => o.number)).toEqual(['DH-10483', 'DH-10484']);
  });
});

describe('checkout', () => {
  const pay = (key?: string) =>
    call(API_ROUTES.checkout, {
      method: 'POST',
      headers: { ...AUTH, ...(key ? { 'idempotency-key': key } : {}) },
      body: JSON.stringify({ paymentMethodId: seedId('pm-visa') }),
    });

  it('needs an idempotency key and does not charge twice for the same key', async () => {
    expect((await pay()).status).toBe(400);
    const first = await pay('checkout-key-1');
    const again = await pay('checkout-key-1');
    expect(first.status).toBe(201);
    expect(OrderDetail.parse(again.body).id).toBe(OrderDetail.parse(first.body).id);
    const basket = Basket.parse((await call(API_ROUTES.basket)).body);
    expect(basket.lines).toHaveLength(0);
  });

  it('returns 404 for an order that is not yours', async () => {
    const { status } = await call(
      pathOf(API_ROUTES.order, { orderId: '01JNOTMINE0000000000000000' }),
      { headers: AUTH },
    );
    expect(status).toBe(404);
  });
});
