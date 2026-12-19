import {
  API_ROUTES,
  ConfirmDelivery,
  ConfirmHandover,
  ConfirmPickup,
  EarningsRange,
  FailTask,
  type OrderDetail,
  type RiderTask,
  RiderEarnings,
  RiderTaskDetail,
  RiderTaskList,
  type TaskKind,
  TaskResult,
} from '@dhulai/contracts';
import { http } from 'msw';
import { z } from 'zod';
import type { RiderRecord } from '../db/ops-state';
import { findOrder, moveOrder, opsOf } from '../db/ops-flow';
import {
  completeTask,
  earningsOf,
  parseTaskId,
  taskDetailOf,
  taskIdOf,
  taskOf,
  tasksFor,
} from '../db/rider-views';
import { db } from '../db/store';
import { apiError, guard, MockHttpError, mockUrl, readBody, readQuery, respond } from '../lib/http';
import { paramOf, requireRider } from '../lib/roles';

interface TaskContext {
  rider: RiderRecord;
  order: OrderDetail;
  task: RiderTask;
}

/** Loads a task and checks it belongs to the calling rider (ownership, not just role). */
function loadTask(
  request: Request,
  params: Record<string, unknown>,
  kinds?: TaskKind[],
): TaskContext {
  const rider = requireRider(request);
  const parsed = parseTaskId(paramOf(params, 'taskId'));
  const notFound = new MockHttpError(apiError('NOT_FOUND', 'Task not found.'));
  if (!parsed) throw notFound;
  const order = findOrder(parsed.orderId);
  const task = taskOf(order);
  if (!task || task.kind !== parsed.kind || opsOf(order).riderId !== rider.id) throw notFound;
  if (kinds && !kinds.includes(task.kind)) {
    throw new MockHttpError(apiError('CONFLICT', 'This step does not fit this task.'));
  }
  return { rider, order, task };
}

/** The finished task, and the task the order moves on to (e.g. drop after pickup). */
function result(order: OrderDetail, task: RiderTask): Response {
  const next = taskOf(order);
  return respond(TaskResult, {
    task: taskDetailOf(order, task),
    nextTaskId: next && next.id !== task.id ? taskIdOf(order.id, next.kind) : null,
  });
}

function checkTag(order: OrderDetail, tag: string): void {
  const expected = opsOf(order).bagTag;
  if (expected && expected.toUpperCase() !== tag.toUpperCase()) {
    throw new MockHttpError(apiError('CODE_INVALID', 'This tag does not match the bag.'));
  }
}

export const riderHandlers = [
  http.get(
    mockUrl(API_ROUTES.riderTasks),
    guard(({ request }) => {
      const rider = requireRider(request);
      const tasks = tasksFor(rider);
      return respond(RiderTaskList, {
        stats: {
          done: rider.doneToday,
          total: rider.doneToday + tasks.length,
          earningsToday: rider.earningsToday,
          cashHeld: rider.cashHeld,
        },
        zone: rider.zone ?? 'Gulberg',
        tasks,
      });
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.riderTask),
    guard(({ request, params }) => {
      const { order, task } = loadTask(request, params);
      return respond(RiderTaskDetail, taskDetailOf(order, task));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskStart),
    guard(({ request, params }) => {
      const { order, task } = loadTask(request, params);
      if (task.kind === 'pickup' && order.status === 'RIDER_ASSIGNED')
        moveOrder(order, 'PICKUP_EN_ROUTE');
      if (task.kind === 'collect' && order.status === 'READY') moveOrder(order, 'COLLECT_EN_ROUTE');
      return respond(RiderTaskDetail, taskDetailOf(order, taskOf(order) ?? task));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskArrive),
    guard(({ request, params }) => {
      const { order, task } = loadTask(request, params);
      if (task.kind === 'pickup' && order.status === 'RIDER_ASSIGNED')
        moveOrder(order, 'PICKUP_EN_ROUTE');
      if (task.kind === 'collect' && order.status === 'READY') moveOrder(order, 'COLLECT_EN_ROUTE');
      opsOf(order).arrived = task.kind;
      return respond(RiderTaskDetail, taskDetailOf(order, taskOf(order) ?? task));
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskPickup),
    guard(async ({ request, params }) => {
      const { rider, order, task } = loadTask(request, params, ['pickup']);
      const body = await readBody(request, ConfirmPickup);
      const mismatch = order.lines.some(
        (line, index) => body.counts[`line-${index}`] !== line.quantity,
      );
      // The customer-confirms-changes flow arrives with the real orders engine (Phase 7).
      if (mismatch) return apiError('CONFLICT', 'Counts do not match the order yet.');
      if (body.bagPhotoUploadId) {
        const upload = db.ops.uploads.get(body.bagPhotoUploadId);
        if (upload?.ownerId !== rider.id || upload.kind !== 'bag_photo')
          return apiError('VALIDATION_FAILED', 'Take the bag photo again.');
      }
      const ops = opsOf(order);
      if (order.status === 'RIDER_ASSIGNED') moveOrder(order, 'PICKUP_EN_ROUTE');
      moveOrder(order, 'PICKED_UP');
      ops.bagTag = body.bagTag.toUpperCase();
      ops.bagPhotos += body.bagPhotoUploadId ? 1 : 0;
      ops.arrived = null;
      if (body.notes) ops.careNotes = [ops.careNotes, body.notes].filter(Boolean).join(' · ');
      completeTask(rider, 'pickup');
      return result(order, task);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskDrop),
    guard(async ({ request, params }) => {
      const { rider, order, task } = loadTask(request, params, ['drop']);
      checkTag(order, (await readBody(request, ConfirmHandover)).bagTag);
      moveOrder(order, 'AT_LAUNDRY');
      const ops = opsOf(order);
      ops.vendorId ??= db.ops.vendors[0]?.id ?? null;
      ops.arrived = null;
      completeTask(rider, 'drop');
      return result(order, task);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskCollect),
    guard(async ({ request, params }) => {
      const { rider, order, task } = loadTask(request, params, ['collect']);
      checkTag(order, (await readBody(request, ConfirmHandover)).bagTag);
      if (order.status === 'READY') moveOrder(order, 'COLLECT_EN_ROUTE');
      moveOrder(order, 'OUT_FOR_DELIVERY');
      opsOf(order).arrived = null;
      completeTask(rider, 'collect');
      return result(order, task);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskDeliver),
    guard(async ({ request, params }) => {
      const { rider, order, task } = loadTask(request, params, ['deliver']);
      const body = await readBody(request, ConfirmDelivery);
      const ops = opsOf(order);
      if (ops.codeAttempts >= 5)
        return apiError('RATE_LIMITED', 'Too many wrong codes. Call partner support.');
      if (body.code !== order.deliveryCode) {
        ops.codeAttempts += 1;
        return apiError('CODE_INVALID', 'That code is not right.');
      }
      if (task.cashToCollect > 0) {
        if (body.cashReceived === null || body.cashReceived < task.cashToCollect)
          return apiError('VALIDATION_FAILED', 'Enter the cash you received.');
        rider.cashHeld += task.cashToCollect;
      }
      moveOrder(order, 'DELIVERED');
      ops.arrived = null;
      completeTask(rider, 'deliver');
      return result(order, task);
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.riderTaskFail),
    guard(async ({ request, params }) => {
      const { order, task } = loadTask(request, params, ['pickup', 'deliver']);
      await readBody(request, FailTask);
      if (task.kind === 'pickup') {
        if (order.status === 'RIDER_ASSIGNED') moveOrder(order, 'PICKUP_EN_ROUTE');
        moveOrder(order, 'PICKUP_FAILED');
      } else {
        moveOrder(order, 'DELIVERY_FAILED');
      }
      opsOf(order).arrived = null;
      return result(order, task);
    }),
  ),

  http.get(
    mockUrl(API_ROUTES.riderEarnings),
    guard(({ request }) => {
      const rider = requireRider(request);
      const { range } = readQuery(request, z.strictObject({ range: EarningsRange }));
      return respond(RiderEarnings, earningsOf(rider, range));
    }),
  ),
];
