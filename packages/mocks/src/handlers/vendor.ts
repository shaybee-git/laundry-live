import {
  API_ROUTES,
  AddBagPhoto,
  AdvanceStage,
  IssueReceipt,
  type OrderDetail,
  type OrderStatus,
  VendorIssue,
  VendorOrder,
  VendorOrderList,
  VendorPayouts,
  type VendorStage,
} from '@dhulai/contracts';
import { http } from 'msw';
import { allOrders, findOrder, moveOrder, opsOf, riderById, shortName } from '../db/ops-flow';
import type { VendorRecord } from '../db/ops-state';
import { karachiWeekday } from '../db/ops-seed';
import { db } from '../db/store';
import { rs } from '../lib/money';
import { karachiDay } from '../lib/time';
import { apiError, guard, MockHttpError, mockUrl, readBody, respond } from '../lib/http';
import { paramOf, requireVendor } from '../lib/roles';

const STAGE_OF: Partial<Record<OrderStatus, VendorStage>> = {
  AT_LAUNDRY: 'received',
  WASHING: 'washing',
  PRESSING: 'pressing',
  READY: 'ready',
  COLLECT_EN_ROUTE: 'ready',
};
const STATUS_OF: Readonly<Record<VendorStage, OrderStatus>> = {
  received: 'AT_LAUNDRY',
  washing: 'WASHING',
  pressing: 'PRESSING',
  ready: 'READY',
};
const NEXT: Readonly<Record<VendorStage, VendorStage | null>> = {
  received: 'washing',
  washing: 'pressing',
  pressing: 'ready',
  ready: null,
};

function vendorOrderOf(order: OrderDetail): VendorOrder | null {
  const stage = STAGE_OF[order.status];
  if (!stage) return null;
  const ops = opsOf(order);
  return {
    id: order.id,
    number: order.number,
    customerName: shortName(ops.customerName),
    pieces: order.pieces,
    itemsSummary: order.lines
      .map((line) => `${line.quantity} × ${line.name}`)
      .join(', ')
      .slice(0, 160),
    due: ops.due,
    stage,
    careNotes: ops.careNotes,
    awaitingRider: stage === 'ready',
    bagPhotos: ops.bagPhotos,
  };
}

/** Only orders dropped at this shop: a partner never sees another shop's bags. */
function shopOrders(vendor: VendorRecord): VendorOrder[] {
  return allOrders()
    .filter((order) => opsOf(order).vendorId === vendor.id)
    .map(vendorOrderOf)
    .filter((order): order is VendorOrder => order !== null)
    .sort((a, b) => Date.parse(a.due) - Date.parse(b.due));
}

function ownOrder(vendor: VendorRecord, params: Record<string, unknown>): OrderDetail {
  const order = findOrder(paramOf(params, 'orderId'));
  if (opsOf(order).vendorId !== vendor.id || !STAGE_OF[order.status]) {
    throw new MockHttpError(apiError('NOT_FOUND', 'Order not found.'));
  }
  return order;
}

const view = (order: OrderDetail) => respond(VendorOrder, vendorOrderOf(order) as VendorOrder);

export const vendorHandlers = [
  http.get(
    mockUrl(API_ROUTES.vendorOrders),
    guard(({ request }) => {
      const vendor = requireVendor(request);
      const items = shopOrders(vendor);
      return respond(VendorOrderList, {
        stats: {
          inShop: items.filter((o) => o.stage !== 'ready').length,
          ready: items.filter((o) => o.stage === 'ready').length,
          earnedToday: vendor.earnedToday,
        },
        items,
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.vendorOrder),
    guard(({ request, params }) => view(ownOrder(requireVendor(request), params))),
  ),

  http.post(
    mockUrl(API_ROUTES.vendorOrderAdvance),
    guard(async ({ request, params }) => {
      const vendor = requireVendor(request);
      const order = ownOrder(vendor, params);
      const { to } = await readBody(request, AdvanceStage);
      const stage = STAGE_OF[order.status] as VendorStage;
      if (NEXT[stage] !== to) return apiError('CONFLICT', 'Move to the next stage in order.');
      moveOrder(order, STATUS_OF[to]);
      if (to === 'ready') {
        // Mark done: the partner's share is booked and a rider gets "Collect from laundry".
        vendor.earnedToday += Math.round(
          order.total * (1 - db.ops.settings.commissionPercent / 100),
        );
        const ops = opsOf(order);
        if (!riderById(ops.riderId)) {
          ops.riderId = db.ops.riders.find((r) => r.status === 'APPROVED' && r.online)?.id ?? null;
        }
      }
      return view(order);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.vendorOrderPhotos),
    guard(async ({ request, params }) => {
      const vendor = requireVendor(request);
      const order = ownOrder(vendor, params);
      const { uploadId } = await readBody(request, AddBagPhoto);
      const upload = db.ops.uploads.get(uploadId);
      if (upload?.ownerId !== vendor.id || upload.kind !== 'bag_photo')
        return apiError('VALIDATION_FAILED', 'Take the photo again.');
      opsOf(order).bagPhotos += 1;
      return view(order);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.vendorOrderIssues),
    guard(async ({ request, params }) => {
      ownOrder(requireVendor(request), params);
      await readBody(request, VendorIssue);
      db.ops.nextVendorTicket += 1;
      return respond(IssueReceipt, { ticketNumber: `PT-${db.ops.nextVendorTicket}` }, 201);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.vendorPayouts),
    guard(({ request }) => {
      const vendor = requireVendor(request);
      const breakdown = [
        { service: 'laundry' as const, orders: 38, amount: rs(21_600) },
        { service: 'dry_cleaning' as const, orders: 14, amount: rs(11_900) },
        { service: 'ironing' as const, orders: 9, amount: rs(4_740) },
      ];
      const gross = breakdown.reduce((sum, row) => sum + row.amount, 0);
      const feePercent = db.ops.settings.commissionPercent;
      const fee = Math.round((gross * feePercent) / 100);
      const today = karachiWeekday();
      return respond(VendorPayouts, {
        weekOrders: breakdown.reduce((sum, row) => sum + row.orders, 0),
        weekTotal: gross - fee,
        paidOn: karachiDay(7 - today),
        accountLabel: vendor.payoutLabel,
        daily: [4200, 5100, 4800, 6200, 5900, 7100, 4940].map(rs),
        breakdown,
        platformFeePercent: feePercent,
        platformFee: fee,
      });
    }),
  ),
];
