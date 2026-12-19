import {
  FREE_CANCELLATION_STATUSES,
  type OrderDetail,
  type OrderStatus,
  type RiderCard,
  type Zone,
  canTransitionOrder,
} from '@dhulai/contracts';
import { apiError, MockHttpError } from '../lib/http';
import { customerOrderOps } from './ops-seed';
import type { OrderOps, RiderRecord } from './ops-state';
import { STATUS_PROGRESS } from './pricing';
import { DELIVERY_CODE, ME } from './seed';
import { db } from './store';

/** Every order the operations side sees: the customer app user's and everyone else's. */
export const allOrders = (): OrderDetail[] => [...db.orders, ...db.ops.orders];

export function findOrder(id: string): OrderDetail {
  const order = allOrders().find((candidate) => candidate.id === id);
  if (!order) throw new MockHttpError(apiError('NOT_FOUND', 'Order not found.'));
  return order;
}

const ZONE_OF_AREA: readonly [string, Zone][] = [
  ['Gulberg', 'Gulberg'],
  ['DHA', 'DHA'],
  ['Johar', 'Johar Town'],
  ['Model Town', 'Model Town'],
  ['Cantt', 'Cantt'],
  ['Garden Town', 'Garden Town'],
  ['Faisal Town', 'Faisal Town'],
  ['Bahria', 'Bahria Town'],
];

export const zoneOfArea = (area: string): Zone | null =>
  ZONE_OF_AREA.find(([prefix]) => area.startsWith(prefix))?.[1] ?? null;

/** Ops facts for an order; orders placed in this session get them on first use. */
export function opsOf(order: OrderDetail): OrderOps {
  let ops = db.ops.orderOps.get(order.id);
  if (!ops) {
    const address = db.addresses.find((candidate) => candidate.label === order.address.label);
    ops = {
      ...customerOrderOps(Date.now()),
      customerName: ME.name,
      area: order.address.area,
      address: address ? `${address.street}, ${address.area}` : order.address.area,
      contactNote: address?.riderNote || 'Call on arrival',
      hasGateCode: Boolean(address?.riderNote.toLowerCase().includes('gate')),
      riderId: null,
      due: order.delivery.end,
    };
    db.ops.orderOps.set(order.id, ops);
  }
  return ops;
}

export const riderCard = (rider: RiderRecord): RiderCard => ({
  name: rider.name,
  initials: initialsOf(rider.name),
  rating: rider.rating ?? 5,
  vehicle: rider.vehicle?.split(' · ')[0] ?? 'Motorbike',
});

export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');

/** "Ayesha Khan" → "Ayesha K." for the laundry partner, who never sees full names. */
export const shortName = (name: string): string => {
  const [first, last] = name.split(/\s+/);
  return last ? `${first} ${last.charAt(0)}.` : (first ?? name);
};

/**
 * The only way an order changes status in the mocks, as the server's state
 * machine service will do it: checks the transition, logs the event and
 * keeps the customer-facing fields in step.
 */
export function moveOrder(order: OrderDetail, to: OrderStatus, now = Date.now()): void {
  if (!canTransitionOrder(order.status, to)) {
    throw new MockHttpError(
      apiError('CONFLICT', `An order that is ${order.status} cannot become ${to}.`),
    );
  }
  const at = new Date(now).toISOString();
  order.status = to;
  order.events.push({ status: to, at });
  order.progress = STATUS_PROGRESS[to];
  order.canCancel = FREE_CANCELLATION_STATUSES.includes(to);
  order.canReschedule = order.canCancel;
  if (to === 'OUT_FOR_DELIVERY') {
    // One known code in the mocks: seeded orders of other customers have no
    // tracking screen to read a random code from.
    order.deliveryCode ??= DELIVERY_CODE;
    db.trackingStartedAt.delete(order.id);
    order.etaMinutes = Math.max(1, Math.round(opsOf(order).distanceKm * 4));
  } else {
    order.etaMinutes = null;
  }
  if (to === 'DELIVERED') {
    order.deliveredAt = at;
    order.deliveryCode = null;
    order.payment = { ...order.payment, paid: true };
  }
}

export function riderById(id: string | null): RiderRecord | undefined {
  return id ? db.ops.riders.find((rider) => rider.id === id) : undefined;
}

/** Puts a rider on an order and tells the customer who is coming. */
export function assignRider(order: OrderDetail, rider: RiderRecord): void {
  const ops = opsOf(order);
  ops.riderId = rider.id;
  ops.arrived = null;
  order.rider = riderCard(rider);
  if (order.status === 'PLACED') moveOrder(order, 'RIDER_ASSIGNED');
}

const UNASSIGNED: readonly OrderStatus[] = ['PLACED'];
export const isUnassigned = (order: OrderDetail): boolean =>
  UNASSIGNED.includes(order.status) && !opsOf(order).riderId;
