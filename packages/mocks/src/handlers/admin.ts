import {
  API_ROUTES,
  AdminDashboard,
  AdminInsights,
  AdminMe,
  AdminRequestOtp,
  AdminSession,
  AdminVerifyOtp,
  InsightsRange,
  OtpRequested,
} from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import { allOrders, isUnassigned, opsOf } from '../db/ops-flow';
import { MOCK_ADMIN_OTP } from '../db/ops-seed';
import { db } from '../db/store';
import { rs } from '../lib/money';
import { apiError, guard, mockUrl, readBody, readQuery, respond } from '../lib/http';
import { requireAdmin } from '../lib/roles';

const RESEND_SECONDS = 60;

/** Sample 30-day revenue in thousands of rupees (prototype REV30). */
export const REV30 = [
  118, 124, 131, 122, 140, 152, 149, 128, 134, 141, 150, 160, 171, 166, 142, 151, 158, 163, 175,
  188, 181, 160, 166, 172, 179, 192, 205, 198, 176, 186,
];

/** Orders placed in this mock session add to the sample day. */
const sessionOrders = () => db.orders.filter((order) => Number(order.number.slice(3)) >= 10485);

export const adminHandlers = [
  http.post(
    mockUrl(API_ROUTES.adminRequestOtp),
    guard(async ({ request }) => {
      const { email } = await readBody(request, AdminRequestOtp);
      const now = Date.now();
      const last = db.ops.adminOtp;
      if (last?.email === email && now - last.sentAt < RESEND_SECONDS * 1000) {
        return apiError('RATE_LIMITED', 'Wait before asking for another code.');
      }
      // Invite-only: the answer is the same for unknown emails, so nobody can probe who is an admin.
      const invited = db.ops.admins.some((admin) => admin.email === email.toLowerCase());
      db.ops.adminOtp = invited ? { email: email.toLowerCase(), attempts: 0, sentAt: now } : null;
      return respond(OtpRequested, {
        length: MOCK_ADMIN_OTP.length,
        resendInSeconds: RESEND_SECONDS,
        expiresInSeconds: 300,
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminVerifyOtp),
    guard(async ({ request }) => {
      const { email, code } = await readBody(request, AdminVerifyOtp);
      const otp = db.ops.adminOtp;
      if (!otp || otp.email !== email.toLowerCase())
        return apiError('OTP_INVALID', 'That code is not right.');
      if (Date.now() - otp.sentAt > 5 * 60 * 1000)
        return apiError('OTP_EXPIRED', 'This code has expired.');
      otp.attempts += 1;
      if (otp.attempts > 5)
        return apiError('RATE_LIMITED', 'Too many attempts. Ask for a new code.');
      if (code !== MOCK_ADMIN_OTP) return apiError('OTP_INVALID', 'That code is not right.');
      db.ops.adminOtp = null;
      const admin = db.ops.admins.find((candidate) => candidate.email === otp.email);
      if (!admin) return apiError('OTP_INVALID', 'That code is not right.');
      admin.lastSignInAt = new Date().toISOString();
      return respond(AdminSession, { adminId: admin.id });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminMe),
    guard(({ request }) => {
      const { id, name, email, role, permissions } = requireAdmin(request);
      return respond(AdminMe, { id, name, email, role, permissions });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminDashboard),
    guard(({ request }) => {
      requireAdmin(request);
      const orders = allOrders();
      const unassigned = orders
        .filter(isUnassigned)
        .sort((a, b) => Date.parse(a.pickup.start) - Date.parse(b.pickup.start));
      const late = orders.filter(
        (order) => opsOf(order).lateMinutes !== null && order.status === 'PICKUP_EN_ROUTE',
      );
      const count = (statuses: string[]) =>
        orders.filter((o) => statuses.includes(o.status)).length;
      const approved = db.ops.riders.filter((rider) => rider.status === 'APPROVED');
      const extra = sessionOrders();
      return respond(AdminDashboard, {
        revenueToday: db.ops.extraRevenueToday + extra.reduce((sum, o) => sum + o.total, 0),
        revenueChangePercent: 9,
        orders: 128 + extra.length,
        onTimePercent: 96.2,
        ridersLive: 14 + approved.filter((rider) => rider.online).length,
        ridersTotal: 18 + approved.length,
        attention: [
          {
            kind: 'unassigned',
            count: unassigned.length,
            refs: unassigned.slice(0, 1).map((o) => o.number),
          },
          { kind: 'late', count: late.length, refs: late.map((o) => opsOf(o).area).slice(0, 3) },
          { kind: 'payment_failed', count: 2, refs: [] },
        ],
        pipeline: {
          pickup: count(['PLACED', 'RIDER_ASSIGNED', 'PICKUP_EN_ROUTE']),
          facility: count(['PICKED_UP', 'AT_LAUNDRY', 'WASHING', 'PRESSING']),
          ready: count(['READY']),
          out: count(['COLLECT_EN_ROUTE', 'OUT_FOR_DELIVERY']),
        },
        applicationsWaiting: db.ops.riders.filter((rider) => rider.status === 'PENDING').length,
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminInsights),
    guard(({ request }) => {
      requireAdmin(request, 'insights');
      const { range } = readQuery(request, z.strictObject({ range: InsightsRange }));
      const series = (range === '30' ? REV30 : REV30.slice(-7)).map((k) => rs(k * 1000));
      return respond(AdminInsights, {
        range,
        revenue: series.reduce((sum, value) => sum + value, 0),
        revenueChangePercent: 18,
        revenueSeries: series,
        ordersByHour: [3, 2, 6, 9, 8, 7, 10, 12, 15, 22, 26, 14],
        peakHours: '19:00–21:00',
        totalOrders: range === '30' ? 1284 : 312,
        serviceMix: [
          { key: 'laundry', percent: 46 },
          { key: 'dry_cleaning', percent: 28 },
          { key: 'ironing', percent: 18 },
          { key: 'express', percent: 8 },
        ],
        topAreas: [
          { area: 'Gulberg', percent: 92, revenue: rs(1_400_000) },
          { area: 'DHA', percent: 78, revenue: rs(1_100_000) },
          { area: 'Johar Town', percent: 54, revenue: rs(780_000) },
          { area: 'Model Town', percent: 41, revenue: rs(590_000) },
        ],
        funnel: [
          { step: 'opens', count: 18_420 },
          { step: 'basket', count: 5_210 },
          { step: 'checkout', count: 2_140 },
          { step: 'paid', count: 1_284 },
        ],
        kpis: {
          repeatPercent: 62,
          repeatDelta: 4,
          avgOrderValue: rs(1316),
          avgOrderValueDelta: 90,
          turnaroundHours: 41,
          turnaroundDelta: -3,
          rating: 4.8,
          ratingDelta: 0.1,
        },
      });
    }),
  ),
];
