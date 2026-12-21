import {
  MOCK_ORIGIN,
  MOCK_PASSWORD,
  MOCK_SESSION,
  mockFetch,
  resetMockState,
  setMockOptions,
} from '@dhulai/mocks';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApiClient } from './client';
import { ApiError } from './transport';

function client(signedIn: boolean, onUnauthenticated = vi.fn()) {
  return createApiClient({
    baseUrl: MOCK_ORIGIN,
    fetch: mockFetch,
    getAuthorization: () => (signedIn ? `Bearer ${MOCK_SESSION}` : null),
    onUnauthenticated,
  });
}

beforeEach(() => {
  resetMockState();
  setMockOptions({ latency: { min: 0, max: 0 }, failureRate: 0 });
});

describe('api client against the mocks', () => {
  it('parses responses with the contracts', async () => {
    const catalog = await client(false).catalog.get();
    expect(catalog.items.length).toBeGreaterThan(10);
    expect(catalog.freeDeliveryFrom).toBe(100_000);
  });

  it('turns API errors into ApiError with the code', async () => {
    const error = await client(false)
      .auth.signIn({ identifier: '+923001234567', password: 'wrong-password-1' })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('INVALID_CREDENTIALS');
  });

  it('reports a 401 so the app can ask the user to sign in', async () => {
    const onUnauthenticated = vi.fn();
    await expect(client(false, onUnauthenticated).orders.list('active')).rejects.toMatchObject({
      code: 'UNAUTHENTICATED',
      status: 401,
    });
    expect(onUnauthenticated).toHaveBeenCalledOnce();
  });

  it('runs a whole order: sign in, edit basket, pay', async () => {
    const guest = client(false);
    await guest.auth.signIn({ identifier: '+923001234567', password: MOCK_PASSWORD });
    const api = client(true);
    const catalog = await api.catalog.get();
    const towel = catalog.items.find((item) => item.name === 'Towel');
    if (!towel) throw new Error('seed changed');
    const basket = await api.basket.setItem({ itemId: towel.id, service: 'laundry', quantity: 2 });
    expect(basket.totals.pieces).toBe(10);
    const methods = await api.payments.list();
    const cod = methods.find((method) => method.kind === 'cod');
    if (!cod) throw new Error('seed changed');
    const order = await api.basket.checkout(cod.id, 'test-key-123');
    expect(order.number).toMatch(/^DH-\d+$/);
    expect(order.payment.paid).toBe(false);
    expect((await api.orders.list('active')).items[0]?.id).toBe(order.id);
  });

  it('times out instead of hanging', async () => {
    const slow = createApiClient({
      baseUrl: MOCK_ORIGIN,
      fetch: (_input, init) =>
        new Promise((_resolve, reject) => {
          init.signal?.addEventListener('abort', () =>
            reject(Object.assign(new Error('aborted'), { name: 'AbortError' })),
          );
        }),
      getAuthorization: () => null,
      timeoutMs: 20,
    });
    await expect(slow.catalog.get()).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
});
