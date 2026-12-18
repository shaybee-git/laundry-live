import {
  API_ROUTES,
  Basket,
  ChatThread,
  CreateIssue,
  CreateRating,
  IssueTicket,
  OrderDetail,
  OrderList,
  OrderListQuery,
  RescheduleOrder,
  SendChatMessage,
  Tracking,
} from '@dhulai/contracts';
import { http } from 'msw';
import { deliveryWindow, slotWindow } from '../db/pricing';
import { ITEMS } from '../db/seed';
import { db } from '../db/store';
import { basketView, chatOf, detailOf, queueRiderReply, summaryOf, trackingOf } from '../db/views';
import { newId } from '../lib/ids';
import {
  MockHttpError,
  apiError,
  guard,
  mockUrl,
  readBody,
  readQuery,
  requireIdempotencyKey,
  requireSession,
  respond,
} from '../lib/http';

const ACTIVE_DONE = new Set(['DELIVERED', 'CANCELLED', 'REFUNDED']);

/** Ownership check: in the mock, every seeded order belongs to the signed-in customer. */
function findOrder(params: Record<string, unknown>) {
  const order = db.orders.find((candidate) => candidate.id === params.orderId);
  if (!order) throw new MockHttpError(apiError('NOT_FOUND', 'Order not found.'));
  return order;
}

export const orderHandlers = [
  http.get(
    mockUrl(API_ROUTES.orders),
    guard(({ request }) => {
      requireSession(request);
      const { state } = readQuery(request, OrderListQuery);
      const items = db.orders
        .filter((order) => (state === 'active') !== ACTIVE_DONE.has(order.status))
        .map((order) => summaryOf(order));
      return respond(OrderList, { items, nextCursor: null });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.order),
    guard(({ request, params }) => {
      requireSession(request);
      return respond(OrderDetail, detailOf(findOrder(params)));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.reorder),
    guard(({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      for (const line of order.lines) {
        const item = ITEMS.find(
          (candidate) => candidate.name === line.name && candidate.prices[line.service],
        );
        if (!item) continue;
        const existing = db.basket.lines.find(
          (l) => l.itemId === item.id && l.service === line.service,
        );
        if (existing) existing.quantity = Math.min(99, existing.quantity + line.quantity);
        else
          db.basket.lines.push({
            id: newId(),
            itemId: item.id,
            service: line.service,
            quantity: line.quantity,
            custom: null,
          });
      }
      db.basket.updatedAt = new Date().toISOString();
      return respond(Basket, basketView());
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.cancelOrder),
    guard(({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      if (!order.canCancel)
        return apiError('CONFLICT', 'This order can no longer be cancelled for free.');
      order.status = 'CANCELLED';
      order.canCancel = false;
      order.canReschedule = false;
      order.progress = 0;
      order.events.push({ status: 'CANCELLED', at: new Date().toISOString() });
      return respond(OrderDetail, detailOf(order));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.rescheduleOrder),
    guard(async ({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      const { day, slotId } = await readBody(request, RescheduleOrder);
      if (!order.canReschedule)
        return apiError('CONFLICT', 'This order can no longer be rescheduled.');
      const pickup = slotWindow(day, slotId);
      if (!pickup) return apiError('SLOT_FULL', 'That slot is no longer available.');
      order.pickup = pickup;
      order.delivery = deliveryWindow(
        pickup,
        [...new Set(order.lines.map((l) => l.service))],
        order.bill.expressFee > 0,
      );
      return respond(OrderDetail, detailOf(order));
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.tracking),
    guard(({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      if (order.status !== 'OUT_FOR_DELIVERY')
        return apiError('CONFLICT', 'This order is not on the way yet.');
      return respond(Tracking, trackingOf(order));
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.chat),
    guard(({ request, params }) => {
      requireSession(request);
      return respond(ChatThread, chatOf(findOrder(params).id));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.chat),
    guard(async ({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      const { text } = await readBody(request, SendChatMessage);
      const thread = chatOf(order.id);
      thread.messages.push({
        id: newId(),
        from: 'me',
        text,
        at: new Date().toISOString(),
        read: false,
      });
      queueRiderReply(order.id);
      return respond(ChatThread, chatOf(order.id), 201);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.issues),
    guard(async ({ request, params }) => {
      requireSession(request);
      findOrder(params);
      await readBody(request, CreateIssue);
      const ticketNumber = `T-${db.nextTicket}`;
      db.nextTicket += 1;
      return respond(IssueTicket, { ticketNumber, replyWithinHours: 4 }, 201);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.rating),
    guard(async ({ request, params }) => {
      requireSession(request);
      const order = findOrder(params);
      const rating = await readBody(request, CreateRating);
      if (rating.tip > 0) requireIdempotencyKey(request);
      if (order.status !== 'DELIVERED')
        return apiError('CONFLICT', 'You can rate an order once it is delivered.');
      if (order.myRating !== null)
        return apiError('CONFLICT', 'You have already rated this order.');
      order.myRating = rating.stars;
      return respond(OrderDetail, detailOf(order));
    }),
  ),
];
