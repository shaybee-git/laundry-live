import {
  API_ROUTES,
  AdminCatalog,
  AdminCatalogItem,
  AdminFinance,
  AdminRiderList,
  ApiErrorBody,
  Basket,
  Catalog,
  OrderDetail,
  PartnerSession,
  RiderProfile,
  RiderTaskList,
  TaskResult,
  UploadTicket,
  pathOf,
} from '@dhulai/contracts';
import type { z } from 'zod';
import { beforeEach, describe, expect, it } from 'vitest';
import { OPS_IDS, MOCK_ADMIN_OTP } from './db/ops-seed';
import { ORDER_IDS, behaviour } from './db/store';
import { MOCK_ORIGIN, MOCK_SESSION } from './lib/http';
import { mockAdminAuthorization, mockPartnerAuthorization } from './lib/roles';
import { MOCK_EMAIL_CODE, MOCK_PASSWORD, mockFetch, resetMockState, setMockOptions } from './index';

const RIDER = { authorization: mockPartnerAuthorization(OPS_IDS.bilal) };
const VENDOR = { authorization: mockPartnerAuthorization(OPS_IDS.sparkle) };
const ADMIN = { authorization: mockAdminAuthorization(OPS_IDS.hamza) };
const CUSTOMER = { authorization: `Bearer ${MOCK_SESSION}` };

async function call(path: string, init: RequestInit & { key?: string } = {}) {
  const headers = new Headers(init.headers);
  if (init.body) headers.set('content-type', 'application/json');
  if (init.key) headers.set('idempotency-key', init.key);
  const response = await mockFetch(`${MOCK_ORIGIN}${path}`, { ...init, headers });
  return { status: response.status, body: (await response.json().catch(() => null)) as unknown };
}

const code = (res: { body: unknown }) => ApiErrorBody.parse(res.body).error.code;
const as = <S extends z.ZodType>(schema: S, res: { body: unknown }): z.infer<S> =>
  schema.parse(res.body);

const post = (path: string, headers: Record<string, string>, body: unknown, key?: string) =>
  call(path, { method: 'POST', headers, body: JSON.stringify(body), key });

beforeEach(() => {
  resetMockState();
  behaviour.autoQuote = false;
  setMockOptions({ latency: { min: 0, max: 0 }, failureRate: 0 });
});

describe('partner and admin auth', () => {
  it('signs a seeded rider in with email or mobile and a password, no code', async () => {
    const byPhone = { identifier: '+923017740112', password: MOCK_PASSWORD, role: 'rider' };
    const wrong = await post(API_ROUTES.partnerSignIn, {}, { ...byPhone, password: 'nope1234' });
    expect(code(wrong)).toBe('INVALID_CREDENTIALS');
    const ok = await post(API_ROUTES.partnerSignIn, {}, byPhone);
    expect(ok.body).toMatchObject({ partnerId: OPS_IDS.bilal, needsApplication: false });
    const byEmail = { ...byPhone, identifier: 'bilal.ahmed@example.com' };
    expect((await post(API_ROUTES.partnerSignIn, {}, byEmail)).status).toBe(200);
  });

  it('signs a laundry partner in only as a laundry partner', async () => {
    const sparkle = { identifier: 'sparkle.laundry@example.com', password: MOCK_PASSWORD };
    const vendor = await post(API_ROUTES.partnerSignIn, {}, { ...sparkle, role: 'vendor' });
    expect(vendor.body).toMatchObject({ partnerId: OPS_IDS.sparkle, role: 'vendor' });
    const rider = await post(API_ROUTES.partnerSignIn, {}, { ...sparkle, role: 'rider' });
    expect(code(rider)).toBe('NOT_FOUND');
  });

  it('refuses a rider sign-up with a mobile number already in use', async () => {
    const taken = { phone: '+923017740112', email: 'new.rider@example.com', password: 'Ride2026' };
    expect(code(await post(API_ROUTES.partnerSignUp, {}, taken))).toBe('PHONE_TAKEN');
  });

  it('never tells an outsider whether an email is an admin', async () => {
    const stranger = await post(API_ROUTES.adminRequestOtp, {}, { email: 'someone@example.com' });
    expect(stranger.status).toBe(200);
    const guess = await post(
      API_ROUTES.adminVerifyOtp,
      {},
      { email: 'someone@example.com', code: MOCK_ADMIN_OTP },
    );
    expect(code(guess)).toBe('OTP_INVALID');
  });

  it('keeps every role on its own routes', async () => {
    expect((await call(API_ROUTES.riderTasks, { headers: VENDOR })).status).toBe(403);
    expect((await call(API_ROUTES.vendorOrders, { headers: RIDER })).status).toBe(403);
    expect((await call(API_ROUTES.adminDashboard, { headers: RIDER })).status).toBe(401);
    expect((await call(API_ROUTES.adminDashboard, { headers: CUSTOMER })).status).toBe(401);
  });
});

describe('loop: rider registers → admin decides → rider status updates', () => {
  async function register(phone: string) {
    const email = `rider${phone.slice(-4)}@example.com`;
    await post(API_ROUTES.partnerSignUp, {}, { phone, email, password: 'Ride2026' });
    const session = await post(
      API_ROUTES.partnerVerifySignUp,
      {},
      { email, code: MOCK_EMAIL_CODE },
    );
    const auth = { authorization: mockPartnerAuthorization(as(PartnerSession, session).partnerId) };
    const upload = async (kind: string) =>
      as(
        UploadTicket,
        await post(API_ROUTES.uploads, auth, { kind, contentType: 'image/jpeg', size: 1200 }),
      ).uploadId;
    const application = {
      fullName: 'Hamid Raza',
      zone: 'Gulberg',
      selfieUploadId: await upload('selfie'),
      cnicNumber: '35202-1234567-1',
      cnicFrontUploadId: await upload('cnic_front'),
      cnicBackUploadId: await upload('cnic_back'),
      bikeRegistration: 'LEB 7781',
      licenceUploadId: null,
      payout: { kind: 'jazzcash', account: '03124457788' },
      termsAccepted: true,
    };
    return { auth, application, id: as(PartnerSession, session).partnerId };
  }

  it('rejects a CNIC in the wrong format and a photo that was never uploaded', async () => {
    const { auth, application } = await register('+923124457788');
    const badCnic = await post(API_ROUTES.riderApplications, auth, {
      ...application,
      cnicNumber: '3520212345671',
    });
    expect(code(badCnic)).toBe('VALIDATION_FAILED');
    const fakePhoto = await post(API_ROUTES.riderApplications, auth, {
      ...application,
      selfieUploadId: '01JNOTANUPLOAD0000000000',
    });
    expect(code(fakePhoto)).toBe('VALIDATION_FAILED');
  });

  it('shows the application to the admin and the approval to the rider', async () => {
    const { auth, application, id } = await register('+923124457788');
    expect(
      as(RiderProfile, await post(API_ROUTES.riderApplications, auth, application)).status,
    ).toBe('PENDING');

    const list = await call(`${API_ROUTES.adminRiders}?tab=applications`, { headers: ADMIN });
    expect(as(AdminRiderList, list).items.map((r) => r.id)).toContain(id);

    const decision = pathOf(API_ROUTES.adminRiderDecision, { riderId: id });
    expect((await post(decision, ADMIN, { action: 'decline' })).status).toBe(400);
    await post(decision, ADMIN, { action: 'approve' });
    const me = await call(API_ROUTES.partnerMe, { headers: auth });
    expect(me.body).toMatchObject({
      status: 'APPROVED',
      riderCode: 'DR-2081',
      decidedBy: 'Hamza R.',
    });

    await post(decision, ADMIN, { action: 'ban', reason: 'Fake documents' });
    expect(as(RiderProfile, await call(API_ROUTES.partnerMe, { headers: auth })).status).toBe(
      'BANNED',
    );
    expect((await call(API_ROUTES.riderTasks, { headers: auth })).status).toBe(403);
  });
});

describe('loop: pickup → laundry → mark done → rider collects → delivered', () => {
  const pickupId = `${ORDER_IDS.awaitingPickup}.pickup`;

  it('moves the customer order through every stage', async () => {
    const counts = { 'line-0': 2, 'line-1': 1, 'line-2': 1, 'line-3': 4 };
    const short = await post(pathOf(API_ROUTES.riderTaskPickup, { taskId: pickupId }), RIDER, {
      counts: { ...counts, 'line-3': 3 },
      bagPhotoUploadId: null,
      bagTag: 'DH-20417',
      notes: '',
    });
    expect(code(short)).toBe('CONFLICT');

    const picked = await post(pathOf(API_ROUTES.riderTaskPickup, { taskId: pickupId }), RIDER, {
      counts,
      bagPhotoUploadId: null,
      bagTag: 'DH-20417',
      notes: 'Ink mark on kurta cuff',
    });
    const dropId = as(TaskResult, picked).nextTaskId ?? '';
    expect(dropId).toBe(`${ORDER_IDS.awaitingPickup}.drop`);
    const wrongTag = await post(pathOf(API_ROUTES.riderTaskDrop, { taskId: dropId }), RIDER, {
      bagTag: 'DH-99999',
    });
    expect(code(wrongTag)).toBe('CODE_INVALID');
    await post(pathOf(API_ROUTES.riderTaskDrop, { taskId: dropId }), RIDER, { bagTag: 'DH-20417' });

    const advance = pathOf(API_ROUTES.vendorOrderAdvance, { orderId: ORDER_IDS.awaitingPickup });
    expect((await post(advance, VENDOR, { to: 'ready' })).status).toBe(409);
    for (const to of ['washing', 'pressing', 'ready']) await post(advance, VENDOR, { to });

    const queue = await call(API_ROUTES.riderTasks, { headers: RIDER });
    const collect = as(RiderTaskList, queue).tasks.find(
      (t) => t.id === `${ORDER_IDS.awaitingPickup}.collect`,
    );
    expect(collect).toBeDefined();

    const collected = await post(
      pathOf(API_ROUTES.riderTaskCollect, { taskId: collect?.id ?? '' }),
      RIDER,
      { bagTag: 'DH-20417' },
    );
    const customer = await call(pathOf(API_ROUTES.order, { orderId: ORDER_IDS.awaitingPickup }), {
      headers: CUSTOMER,
    });
    expect(as(OrderDetail, customer).status).toBe('OUT_FOR_DELIVERY');
    const deliveryCode = as(OrderDetail, customer).deliveryCode ?? '';

    const deliver = pathOf(API_ROUTES.riderTaskDeliver, {
      taskId: as(TaskResult, collected).nextTaskId ?? '',
    });
    const wrong = await post(deliver, RIDER, {
      code: deliveryCode === '0000' ? '1111' : '0000',
      cashReceived: null,
      doorPhotoUploadId: null,
    });
    expect(code(wrong)).toBe('CODE_INVALID');
    await post(deliver, RIDER, { code: deliveryCode, cashReceived: null, doorPhotoUploadId: null });
    const done = await call(pathOf(API_ROUTES.order, { orderId: ORDER_IDS.awaitingPickup }), {
      headers: CUSTOMER,
    });
    expect(as(OrderDetail, done).status).toBe('DELIVERED');
  });

  it('hides another rider’s task', async () => {
    const zain = { authorization: mockPartnerAuthorization(OPS_IDS.zain) };
    expect(
      (await call(pathOf(API_ROUTES.riderTask, { taskId: pickupId }), { headers: zain })).status,
    ).toBe(404);
  });
});

describe('loop: admin catalog and quotes reach the customer app', () => {
  it('publishes a new item and hides it again', async () => {
    const created = await post(API_ROUTES.adminCatalogItems, ADMIN, {
      name: 'Sherwani',
      category: 'men',
      icon: 'suit',
      photoUploadId: null,
      prices: { dry_cleaning: 90_000, ironing: 25_000 },
      turnaroundHours: 48,
      visible: true,
    });
    const names = async () => as(Catalog, await call(API_ROUTES.catalog)).items.map((i) => i.name);
    expect(await names()).toContain('Sherwani');
    await call(pathOf(API_ROUTES.adminCatalogItem, { itemId: as(AdminCatalogItem, created).id }), {
      method: 'PATCH',
      headers: ADMIN,
      body: JSON.stringify({ visible: false }),
    });
    expect(await names()).not.toContain('Sherwani');
  });

  it('sends a custom quote into the customer basket', async () => {
    const basket = await post(
      API_ROUTES.basketCustomPieces,
      {},
      {
        name: 'Bridal lehenga',
        service: 'dry_cleaning',
        fabric: 'zari',
        quantity: 1,
        notes: 'Heavy work',
        photoCount: 1,
      },
    );
    const line = as(Basket, basket).lines.find((l) => l.custom);
    expect(line?.custom?.status).toBe('QUOTE_PENDING');
    const lineId = line?.id ?? '';
    const queue = await call(API_ROUTES.adminCatalog, { headers: ADMIN });
    expect(as(AdminCatalog, queue).quotes.map((q) => q.id)).toContain(lineId);
    await post(pathOf(API_ROUTES.adminQuote, { quoteId: lineId }), ADMIN, {
      price: 220_000,
    });
    const after = await call(API_ROUTES.basket);
    const quoted = as(Basket, after).lines.find((l) => l.id === lineId);
    expect(quoted).toMatchObject({ unitPrice: 220_000, custom: { status: 'QUOTED' } });
  });

  it('marks rider cash as deposited once per key', async () => {
    const first = await post(
      API_ROUTES.adminCashDeposits,
      ADMIN,
      { riderId: OPS_IDS.bilal },
      'deposit-key-1',
    );
    expect(as(AdminFinance, first).riders.find((r) => r.riderId === OPS_IDS.bilal)?.deposited).toBe(
      true,
    );
    const again = await post(
      API_ROUTES.adminCashDeposits,
      ADMIN,
      { riderId: OPS_IDS.bilal },
      'deposit-key-1',
    );
    expect(again.status).toBe(200);
  });
});
