import {
  API_ROUTES,
  AdminOrderList,
  AdminOrderQuery,
  AdminOrderRow,
  AdminRiderDetail,
  AdminRiderList,
  type AdminRiderRow,
  type AdminRiderStatus,
  AdminRiderTab,
  AssignRider,
  AutoAssignResult,
  Dispatch,
  type DispatchCandidate,
  type OrderDetail,
  RiderDecision,
  canTransitionAccount,
  canTransitionRiderApplication,
} from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import type { AdminRecord, RiderRecord } from '../db/ops-state';
import {
  allOrders,
  assignRider,
  findOrder,
  initialsOf,
  isUnassigned,
  opsOf,
  riderById,
} from '../db/ops-flow';
import { payoutLabel } from '../db/partner-views';
import { tasksFor } from '../db/rider-views';
import { db } from '../db/store';
import { summaryOf } from '../db/views';
import { newId } from '../lib/ids';
import {
  apiError,
  guard,
  MockHttpError,
  mockUrl,
  readBody,
  readQuery,
  requireIdempotencyKey,
  respond,
} from '../lib/http';
import { paramOf, requireAdmin } from '../lib/roles';

const PICKUP = ['RIDER_ASSIGNED', 'PICKUP_EN_ROUTE'];
const OUT = ['COLLECT_EN_ROUTE', 'OUT_FOR_DELIVERY'];

function filterOf(order: OrderDetail): AdminOrderRow['filter'] {
  if (isUnassigned(order)) return 'unassigned';
  if (PICKUP.includes(order.status)) return opsOf(order).lateMinutes === null ? 'pickup' : 'late';
  if (OUT.includes(order.status)) return 'out';
  return null;
}

function rowOf(order: OrderDetail): AdminOrderRow {
  const ops = opsOf(order);
  const filter = filterOf(order);
  return {
    id: order.id,
    number: order.number,
    customerName: ops.customerName,
    area: ops.area,
    pieces: order.pieces,
    window: filter === 'out' ? order.delivery : order.pickup,
    total: order.total,
    paymentLabel: order.payment.label,
    filter,
    lateMinutes: filter === 'late' ? ops.lateMinutes : null,
    etaMinutes: filter === 'out' ? summaryOf(order).etaMinutes : null,
    riderName: riderById(ops.riderId)?.name ?? null,
  };
}

function candidatesFor(): DispatchCandidate[] {
  return db.ops.riders
    .filter((rider) => rider.status === 'APPROVED' && rider.online)
    .map((rider) => {
      const queued = tasksFor(rider).length;
      const load: DispatchCandidate['load'] = rider.atFacility
        ? 'at_facility'
        : queued
          ? 'queued'
          : 'free';
      return {
        riderId: rider.id,
        name: rider.name,
        initials: initialsOf(rider.name),
        distanceKm: rider.distanceKm,
        load,
        queued,
        rating: rider.rating ?? 5,
        point: rider.point,
      };
    })
    .sort((a, b) => a.queued - b.queued || a.distanceKm - b.distanceKm);
}

const STATUS_OF: Readonly<Record<RiderRecord['status'], AdminRiderStatus | null>> = {
  NONE: null,
  PENDING: 'pending',
  APPROVED: 'active',
  DECLINED: 'declined',
  BANNED: 'banned',
};

function riderRow(rider: RiderRecord): AdminRiderRow | null {
  const status = STATUS_OF[rider.status];
  if (!status) return null;
  return {
    id: rider.id,
    name: rider.name,
    initials: initialsOf(rider.name),
    zone: rider.zone,
    status,
    submittedAt: rider.submittedAt,
    rating: rider.rating,
    trips: rider.trips,
    cashHeld: rider.cashHeld,
    reason: rider.reason,
  };
}

const maskPhone = (phone: string) => `0${phone.slice(3, 6)} •••• ${phone.slice(-3)}`;
const maskCnic = (cnic: string | null) =>
  cnic ? `${cnic.slice(0, 5)}-*****${cnic.slice(11, 13)}-${cnic.slice(-1)}` : '—';

function riderDetail(rider: RiderRecord): AdminRiderDetail {
  const row = riderRow(rider);
  if (!row) throw new MockHttpError(apiError('NOT_FOUND', 'Rider not found.'));
  return {
    ...row,
    phoneMasked: maskPhone(rider.phone),
    cnicMasked: maskCnic(rider.cnic),
    faceMatchPercent: rider.faceMatchPercent,
    cnicCheck: rider.cnic ? 'valid' : 'pending',
    backgroundCheck: 'clear',
    vehicle: rider.vehicle ?? '—',
    payoutLabel: payoutLabel(rider.payout) ?? '—',
    documents: {
      selfie: rider.documents.selfie,
      cnicFront: rider.documents.cnicFront,
      cnicBack: rider.documents.cnicBack,
    },
  };
}

/** Append-only audit log of every admin decision (who, what, before/after, when). */
export function audit(
  admin: AdminRecord,
  action: string,
  target: string,
  before: string,
  after: string,
): void {
  db.ops.audit.push({
    id: newId(),
    adminId: admin.id,
    action,
    target,
    before,
    after,
    at: new Date().toISOString(),
  });
}

function decide(rider: RiderRecord, admin: AdminRecord, decision: RiderDecision): void {
  const before = rider.status;
  const conflict = () =>
    new MockHttpError(
      apiError('CONFLICT', `A ${before.toLowerCase()} rider cannot be changed that way.`),
    );
  switch (decision.action) {
    case 'approve':
      if (before !== 'PENDING' || !canTransitionRiderApplication('PENDING', 'APPROVED'))
        throw conflict();
      rider.status = 'APPROVED';
      rider.riderCode = `DR-${db.ops.nextRiderCode++}`;
      rider.decidedBy = admin.shortName;
      rider.reason = null;
      break;
    case 'decline':
      if (before !== 'PENDING' || !canTransitionRiderApplication('PENDING', 'DECLINED'))
        throw conflict();
      rider.status = 'DECLINED';
      rider.decidedBy = admin.shortName;
      rider.reason = decision.reason ?? null;
      break;
    case 'ban':
      if (before !== 'APPROVED' || !canTransitionAccount('ACTIVE', 'BANNED')) throw conflict();
      rider.status = 'BANNED';
      rider.online = false;
      rider.reason = decision.reason ?? null;
      break;
    case 'restore':
      if (before === 'BANNED' && canTransitionAccount('BANNED', 'ACTIVE'))
        rider.status = 'APPROVED';
      // A declined application is reopened for review rather than approved outright.
      else if (before === 'DECLINED') rider.status = 'PENDING';
      else throw conflict();
      rider.reason = null;
      break;
  }
  audit(admin, `rider.${decision.action}`, rider.id, before, rider.status);
}

export const adminOpsHandlers = [
  http.get(
    mockUrl(API_ROUTES.adminOrders),
    guard(({ request }) => {
      requireAdmin(request, 'orders');
      const { filter } = readQuery(request, AdminOrderQuery);
      const rows = allOrders().map(rowOf);
      const counts = { unassigned: 0, late: 0, pickup: 0, out: 0 };
      for (const row of rows) if (row.filter) counts[row.filter] += 1;
      return respond(AdminOrderList, {
        counts,
        items: rows.filter((row) => row.filter === filter),
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminAutoAssign),
    guard(({ request }) => {
      const admin = requireAdmin(request, 'dispatch');
      const key = requireIdempotencyKey(request);
      const seen = db.idempotency.get(key);
      if (seen) return respond(AutoAssignResult, seen as AutoAssignResult);
      let assigned = 0;
      for (const order of allOrders().filter(isUnassigned)) {
        const best = candidatesFor().find((candidate) => candidate.load !== 'at_facility');
        const rider = riderById(best?.riderId ?? null);
        if (!rider) break;
        assignRider(order, rider);
        audit(admin, 'order.assign', order.id, 'unassigned', rider.id);
        assigned += 1;
      }
      const body = { assigned };
      db.idempotency.set(key, body);
      return respond(AutoAssignResult, body);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminDispatch),
    guard(({ request, params }) => {
      requireAdmin(request, 'dispatch');
      const order = findOrder(paramOf(params, 'orderId'));
      const candidates = candidatesFor();
      return respond(Dispatch, {
        order: rowOf(order),
        ridersLive: 14 + candidates.length,
        orderPoint: opsOf(order).point,
        candidates,
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminAssign),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'dispatch');
      const order = findOrder(paramOf(params, 'orderId'));
      const { riderId } = await readBody(request, AssignRider);
      const rider = riderById(riderId);
      if (!rider || rider.status !== 'APPROVED') return apiError('NOT_FOUND', 'Rider not found.');
      if (!PICKUP.includes(order.status) && order.status !== 'PLACED')
        return apiError('CONFLICT', 'This order can no longer be reassigned.');
      const before = opsOf(order).riderId ?? 'unassigned';
      assignRider(order, rider);
      audit(admin, 'order.assign', order.id, before, rider.id);
      return respond(AdminOrderRow, rowOf(order));
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminRiders),
    guard(({ request }) => {
      requireAdmin(request, 'riders');
      const { tab } = readQuery(request, z.strictObject({ tab: AdminRiderTab }));
      const rows = db.ops.riders.map(riderRow).filter((row): row is AdminRiderRow => row !== null);
      const inTab = (row: AdminRiderRow) =>
        tab === 'applications'
          ? row.status === 'pending'
          : tab === 'active'
            ? row.status === 'active'
            : row.status === 'banned' || row.status === 'declined';
      return respond(AdminRiderList, {
        pendingCount: rows.filter((row) => row.status === 'pending').length,
        items: rows
          .filter(inTab)
          .sort((a, b) => Date.parse(b.submittedAt ?? '0') - Date.parse(a.submittedAt ?? '0')),
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.adminRider),
    guard(({ request, params }) => {
      requireAdmin(request, 'riders');
      const rider = riderById(paramOf(params, 'riderId'));
      if (!rider) return apiError('NOT_FOUND', 'Rider not found.');
      return respond(AdminRiderDetail, riderDetail(rider));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminRiderDecision),
    guard(async ({ request, params }) => {
      const admin = requireAdmin(request, 'riders');
      const rider = riderById(paramOf(params, 'riderId'));
      if (!rider) return apiError('NOT_FOUND', 'Rider not found.');
      decide(rider, admin, await readBody(request, RiderDecision));
      return respond(AdminRiderDetail, riderDetail(rider));
    }),
  ),
];
