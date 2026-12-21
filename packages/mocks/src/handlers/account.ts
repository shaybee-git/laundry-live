import {
  API_ROUTES,
  CareProfile,
  Club,
  JoinClub,
  Me,
  NotificationList,
  SaveCareProfile,
  SetAutoTopUp,
  TopUp,
  UpdateMe,
  Wallet,
} from '@dhulai/contracts';
import { http } from 'msw';
import { CLUB_PLANS, ME, REFERRAL } from '../db/seed';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import {
  apiError,
  guard,
  mockUrl,
  readBody,
  requireIdempotencyKey,
  requireSession,
  respond,
} from '../lib/http';

function meView(): Me {
  const delivered = db.orders.filter((order) => order.status === 'DELIVERED').length;
  return {
    id: ME.id,
    name: db.name,
    initials: ME.initials,
    phone: ME.phone,
    // The seed customer has history from before this sample data.
    stats: { orders: 11 + delivered, saved: ME.saved },
    orderUpdates: db.orderUpdates,
    savedAddresses: db.addresses.length,
    paymentSummary: 'Visa, JazzCash',
  };
}

function walletView(): Wallet {
  const card = db.paymentMethods.find((method) => method.kind === 'card');
  return {
    ...db.wallet,
    ledger: db.ledger,
    topUpMethod: card ? { id: card.id, label: card.label } : null,
  };
}

export const accountHandlers = [
  http.get(
    mockUrl(API_ROUTES.me),
    guard(({ request }) => {
      requireSession(request);
      return respond(Me, meView());
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.me),
    guard(async ({ request }) => {
      requireSession(request);
      const update = await readBody(request, UpdateMe);
      if (update.orderUpdates !== undefined) db.orderUpdates = update.orderUpdates;
      if (update.name !== undefined) db.name = update.name;
      return respond(Me, meView());
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.careProfile),
    guard(({ request }) => {
      requireSession(request);
      return respond(CareProfile, db.care);
    }),
  ),

  http.put(
    mockUrl(API_ROUTES.careProfile),
    guard(async ({ request }) => {
      requireSession(request);
      db.care = await readBody(request, SaveCareProfile);
      return respond(CareProfile, db.care);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.wallet),
    guard(({ request }) => {
      requireSession(request);
      return respond(Wallet, walletView());
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.walletTopUp),
    guard(async ({ request }) => {
      requireSession(request);
      const key = requireIdempotencyKey(request);
      const { amount, paymentMethodId } = await readBody(request, TopUp);
      if (db.idempotency.has(key)) return respond(Wallet, walletView(), 201);
      const method = db.paymentMethods.find((candidate) => candidate.id === paymentMethodId);
      if (!method || method.kind === 'wallet' || method.kind === 'cod') {
        return apiError('VALIDATION_FAILED', 'Top up with a card or mobile wallet.');
      }
      db.wallet.balance += amount;
      db.ledger.unshift({
        id: newId(),
        kind: 'top_up',
        title: `Top up · ${method.label}`,
        at: new Date().toISOString(),
        amount,
      });
      db.idempotency.set(key, true);
      return respond(Wallet, walletView(), 201);
    }),
  ),

  http.put(
    mockUrl(API_ROUTES.walletAutoTopUp),
    guard(async ({ request }) => {
      requireSession(request);
      const { enabled } = await readBody(request, SetAutoTopUp);
      db.wallet.autoTopUp = { ...db.wallet.autoTopUp, enabled };
      return respond(Wallet, walletView());
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.club),
    guard(({ request }) => {
      requireSession(request);
      return respond(Club, { plans: [...CLUB_PLANS], member: db.clubMember, referral: REFERRAL });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.joinClub),
    guard(async ({ request }) => {
      requireSession(request);
      requireIdempotencyKey(request);
      const { planId } = await readBody(request, JoinClub);
      if (!CLUB_PLANS.some((plan) => plan.id === planId))
        return apiError('NOT_FOUND', 'Plan not found.');
      db.clubMember = true;
      return respond(Club, { plans: [...CLUB_PLANS], member: true, referral: REFERRAL }, 201);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.notifications),
    guard(({ request }) => {
      requireSession(request);
      return respond(NotificationList, {
        items: db.notifications,
        unread: db.notifications.filter((note) => !note.read).length,
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.notificationsRead),
    guard(({ request }) => {
      requireSession(request);
      for (const note of db.notifications) note.read = true;
      return respond(NotificationList, { items: db.notifications, unread: 0 });
    }),
  ),
];
