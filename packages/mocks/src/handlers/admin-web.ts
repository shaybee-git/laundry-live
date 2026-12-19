import {
  API_ROUTES,
  AdminAuditLog,
  AdminCustomerRow,
  AdminCustomerList,
  type AdminLedgerEntry,
  AdminLedger,
  AdminPartnerList,
  AdminPromotion,
  AdminPromotionList,
  BlockCustomer,
  CreatePromotion,
  type CustomerSegment,
  type OrderStatus,
  UpdatePromotion,
} from '@dhulai/contracts';
import { http } from 'msw';
import type { CustomerRecord } from '../db/admin-web-seed';
import { allOrders, opsOf, riderById } from '../db/ops-flow';
import { ME } from '../db/seed';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import { apiError, guard, mockUrl, readBody, respond } from '../lib/http';
import { paramOf, requireAdmin } from '../lib/roles';
import { audit } from './admin-ops';

const DAY_MS = 24 * 60 * 60 * 1000;
const IN_SHOP: readonly OrderStatus[] = ['AT_LAUNDRY', 'WASHING', 'PRESSING'];

const maskPhone = (phone: string) => `0${phone.slice(3, 6)} •••• ${phone.slice(-3)}`;

function customerRow(record: CustomerRecord, now: number): AdminCustomerRow {
  let { orders, spent, lastOrderDaysAgo } = record;
  if (record.id === ME.id) {
    // The customer app's own orders, so an order placed there shows up here.
    const placed = db.orders.filter((order) => order.status !== 'CANCELLED');
    orders = placed.length;
    spent = placed.reduce((sum, order) => sum + order.total, 0);
    const latest = Math.max(0, ...placed.map((order) => Date.parse(order.placedAt)));
    lastOrderDaysAgo = latest ? Math.floor((now - latest) / DAY_MS) : null;
  }
  return {
    id: record.id,
    name: record.name,
    phoneMasked: maskPhone(record.phone),
    area: record.area,
    orders,
    spent,
    walletBalance: record.walletBalance,
    lastOrderAt:
      lastOrderDaysAgo === null ? null : new Date(now - lastOrderDaysAgo * DAY_MS).toISOString(),
    segment: record.segment,
    blocked: record.blocked,
  };
}

/** Today's live money movements on top of the seeded ledger, newest first. */
function ledgerEntries(): AdminLedgerEntry[] {
  const sessionPayments = db.orders
    .filter((order) => Number(order.number.slice(3)) >= 10485 && order.payment.paid)
    .map((order): AdminLedgerEntry => ({
      id: `${order.id}-pay`,
      at: order.placedAt,
      type: 'order_payment',
      reference: order.number,
      method: order.payment.label,
      amount: order.total,
    }));
  const deposits = db.ops.audit
    .filter((entry) => entry.action === 'cash.deposit')
    .map((entry): AdminLedgerEntry => ({
      id: `${entry.id}-cash`,
      at: entry.at,
      type: 'cash_deposit',
      reference: riderById(entry.target)?.name ?? 'Rider',
      method: 'Cash at hub',
      amount: Number(entry.before),
    }));
  return [...db.web.ledger, ...sessionPayments, ...deposits].sort((a, b) =>
    b.at.localeCompare(a.at),
  );
}

export const adminWebHandlers = [
  http.get(
    mockUrl(API_ROUTES.adminCustomers),
    guard(({ request }) => {
      requireAdmin(request, 'customers');
      const now = Date.now();
      const items = db.web.customers.map((record) => customerRow(record, now));
      const count = (segment: CustomerSegment) =>
        items.filter((row) => row.segment === segment).length;
      const counts = {
        new: count('new'),
        loyal: count('loyal'),
        high_value: count('high_value'),
        at_risk: count('at_risk'),
      };
      return respond(AdminCustomerList, { counts, items });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminCustomerBlock),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'customers');
      const id = paramOf(params, 'customerId');
      const { blocked, reason } = await readBody(request, BlockCustomer);
      const record = db.web.customers.find((candidate) => candidate.id === id);
      if (!record) return apiError('NOT_FOUND', 'Customer not found.');
      if (blocked && (reason?.length ?? 0) < 3) {
        return apiError('VALIDATION_FAILED', 'A reason is required to block.');
      }
      audit(
        admin,
        blocked ? 'customer.block' : 'customer.unblock',
        id,
        String(record.blocked),
        String(blocked),
      );
      record.blocked = blocked;
      return respond(AdminCustomerRow, customerRow(record, Date.now()));
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminPromotions),
    guard(({ request }) => {
      requireAdmin(request, 'promotions');
      return respond(AdminPromotionList, { items: db.web.promotions });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminPromotions),
    guard(async ({ request }) => {
      const admin = requireAdmin(request, 'promotions');
      const input = await readBody(request, CreatePromotion);
      if (db.web.promotions.some((promo) => promo.code === input.code)) {
        return apiError('CONFLICT', 'That code already exists.');
      }
      const promo: AdminPromotion = { id: newId(), ...input, used: 0, active: true };
      db.web.promotions.unshift(promo);
      audit(admin, 'promotion.create', promo.id, '', promo.code);
      return respond(AdminPromotion, promo, 201);
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.adminPromotion),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'promotions');
      const id = paramOf(params, 'promotionId');
      const { active } = await readBody(request, UpdatePromotion);
      const promo = db.web.promotions.find((candidate) => candidate.id === id);
      if (!promo) return apiError('NOT_FOUND', 'Promotion not found.');
      audit(admin, 'promotion.active', promo.id, String(promo.active), String(active));
      promo.active = active;
      return respond(AdminPromotion, promo);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminPartners),
    guard(({ request }) => {
      requireAdmin(request, 'partners');
      const orders = allOrders();
      const items = db.ops.vendors.map((vendor) => {
        const mine = orders.filter((order) => opsOf(order).vendorId === vendor.id);
        const stats = db.web.partnerStats.get(vendor.id);
        return {
          id: vendor.id,
          shopName: vendor.shopName,
          area: vendor.area,
          staff: vendor.staff.length,
          capacity: stats?.capacity ?? 0,
          inShop: mine.filter((order) => IN_SHOP.includes(order.status)).length,
          ready: mine.filter((order) => order.status === 'READY').length,
          onTimePercent: stats?.onTimePercent ?? 0,
          rating: stats?.rating ?? 0,
          earnedToday: vendor.earnedToday,
          payoutDue: stats?.payoutDue ?? 0,
          payoutLabel: vendor.payoutLabel,
        };
      });
      return respond(AdminPartnerList, { items });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminLedger),
    guard(({ request }) => {
      requireAdmin(request, 'finance');
      return respond(AdminLedger, { items: ledgerEntries() });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminAudit),
    guard(({ request }) => {
      const admin = requireAdmin(request);
      if (admin.role !== 'main_admin') return apiError('FORBIDDEN', 'Main admins only.');
      const items = [...db.ops.audit].reverse().map((entry) => ({
        id: entry.id,
        adminName: db.ops.admins.find((a) => a.id === entry.adminId)?.name ?? 'Admin',
        action: entry.action,
        target: entry.target,
        before: entry.before,
        after: entry.after,
        at: entry.at,
      }));
      return respond(AdminAuditLog, { items });
    }),
  ),
];
