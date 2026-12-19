import type {
  OrderDetail,
  OrderStatus,
  RiderEarnings,
  RiderTask,
  RiderTaskDetail,
  TaskKind,
} from '@dhulai/contracts';
import { rs } from '../lib/money';
import { addHours, karachiDay, karachiInstant } from '../lib/time';
import { allOrders, initialsOf, opsOf } from './ops-flow';
import { karachiWeekday } from './ops-seed';
import type { RiderRecord, VendorRecord } from './ops-state';
import { db } from './store';

/** Which task an order is for its rider, by status. */
const KIND_OF: Partial<Record<OrderStatus, TaskKind>> = {
  RIDER_ASSIGNED: 'pickup',
  PICKUP_EN_ROUTE: 'pickup',
  PICKED_UP: 'drop',
  READY: 'collect',
  COLLECT_EN_ROUTE: 'collect',
  OUT_FOR_DELIVERY: 'deliver',
};
const KIND_RANK: Readonly<Record<TaskKind, number>> = {
  pickup: 0,
  deliver: 1,
  collect: 2,
  drop: 3,
};

export const TASK_PAY: Readonly<Record<TaskKind, number>> = {
  pickup: rs(90),
  deliver: rs(90),
  drop: rs(50),
  collect: rs(50),
};

const SEP = '.';
export const taskIdOf = (orderId: string, kind: TaskKind): string => `${orderId}${SEP}${kind}`;

export function parseTaskId(taskId: string): { orderId: string; kind: TaskKind } | null {
  const [orderId, kind] = taskId.split(SEP);
  if (!orderId || !kind || !(kind in KIND_RANK)) return null;
  return { orderId, kind: kind as TaskKind };
}

export const taskKindOf = (order: OrderDetail): TaskKind | undefined => KIND_OF[order.status];

function vendorOf(order: OrderDetail): VendorRecord | undefined {
  const id = opsOf(order).vendorId;
  return db.ops.vendors.find((vendor) => vendor.id === id) ?? db.ops.vendors[0];
}

const PAYMENT: Partial<Record<OrderDetail['payment']['kind'], RiderTask['payment']>> = {
  cod: 'cash',
  jazzcash: 'jazzcash',
  easypaisa: 'easypaisa',
};

export function taskOf(order: OrderDetail): RiderTask | null {
  const kind = taskKindOf(order);
  if (!kind) return null;
  const ops = opsOf(order);
  const atShop = kind === 'drop' || kind === 'collect';
  const vendor = atShop ? vendorOf(order) : undefined;
  const distanceKm = atShop ? 1.4 : ops.distanceKm;
  const window =
    kind === 'pickup' || kind === 'drop'
      ? order.pickup
      : kind === 'deliver'
        ? order.delivery
        : { start: addHours(order.delivery.start, -1), end: order.delivery.start };
  return {
    id: taskIdOf(order.id, kind),
    kind,
    orderId: order.id,
    orderNumber: order.number,
    placeName: vendor?.shopName ?? ops.customerName,
    area: vendor?.area ?? ops.area,
    address: vendor?.address ?? ops.address,
    window,
    pieces: order.pieces,
    payment: PAYMENT[order.payment.kind] ?? 'prepaid',
    cashToCollect: kind === 'deliver' && order.payment.kind === 'cod' ? order.total : 0,
    distanceKm,
    etaMinutes: Math.max(1, Math.round(distanceKm * 5)),
    hasGateCode: !atShop && ops.hasGateCode,
    arrived: ops.arrived === kind,
  };
}

export function tasksFor(rider: RiderRecord): RiderTask[] {
  return allOrders()
    .filter((order) => opsOf(order).riderId === rider.id)
    .map(taskOf)
    .filter((task): task is RiderTask => task !== null)
    .sort(
      (a, b) =>
        Date.parse(a.window.start) - Date.parse(b.window.start) ||
        KIND_RANK[a.kind] - KIND_RANK[b.kind],
    );
}

export function taskDetailOf(order: OrderDetail, task: RiderTask): RiderTaskDetail {
  const ops = opsOf(order);
  const atShop = task.kind === 'drop' || task.kind === 'collect';
  const street = task.address.split(',').map((part) => part.trim());
  return {
    ...task,
    contact: {
      name: task.placeName,
      initials: initialsOf(task.placeName),
      note: atShop ? 'Hand the bag over at the counter' : ops.contactNote,
    },
    lines: order.lines.map((line, index) => ({
      key: `line-${index}`,
      name: line.name,
      service: line.service,
      expected: line.quantity,
    })),
    bagTag: ops.bagTag,
    bagCount: Math.max(1, Math.ceil(order.pieces / 8)),
    turn: { metres: 250, street: street[1] ?? street[0] ?? task.area },
  };
}

export function earningsOf(
  rider: RiderRecord,
  range: 'today' | 'week',
  now = Date.now(),
): RiderEarnings {
  const todayIndex = karachiWeekday(now);
  const week = Array.from({ length: 7 }, (_, i) =>
    i < todayIndex ? (rider.weekBefore[i] ?? 0) : i === todayIndex ? rider.earningsToday : 0,
  );
  const weekTotal = week.reduce((sum, value) => sum + value, 0);
  const share = range === 'today' && weekTotal > 0 ? rider.earningsToday / weekTotal : 1;
  const tips = Math.round(rider.tips * share);
  const peakBonus = Math.round(rider.peakBonus * share);
  const total = range === 'today' ? rider.earningsToday : weekTotal;
  const monday = karachiDay(-todayIndex, now);
  return {
    range,
    total,
    tasks: range === 'today' ? rider.doneToday : 35 + rider.doneToday,
    changePercent: 12,
    week,
    todayIndex,
    breakdown: { taskPay: Math.max(0, total - tips - peakBonus), peakBonus, tips },
    cashToDeposit: rider.cashHeld,
    hub: `${rider.zone ?? 'Gulberg'} hub`,
    depositBy: '22:00',
    periodStart:
      range === 'today'
        ? karachiInstant(karachiDay(0, now), '00:00')
        : karachiInstant(monday, '00:00'),
  };
}

/** Counts the finished task towards today's pay. */
export function completeTask(rider: RiderRecord, kind: TaskKind): void {
  rider.doneToday += 1;
  rider.earningsToday += TASK_PAY[kind];
  if (kind === 'deliver') rider.trips += 1;
}
