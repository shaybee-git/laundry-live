import { z } from 'zod';
import { OrderStatus } from '../orders/order-status';
import { ServiceKey } from './catalog';
import { Id, Instant, OrderNumber, Paisa, TimeWindow } from './common';
import { PaymentKind } from './checkout';

export const RiderCard = z.object({
  name: z.string().max(60),
  initials: z.string().max(3),
  rating: z.number().min(0).max(5),
  vehicle: z.string().max(60),
});
export type RiderCard = z.infer<typeof RiderCard>;

export const OrderSummary = z.object({
  id: Id,
  number: OrderNumber,
  status: OrderStatus,
  pieces: z.int().min(0),
  total: Paisa,
  /** Short description for past orders: "Suit (2 pc) · Dry Cleaning". */
  summary: z.string().max(120),
  placedAt: Instant,
  pickup: TimeWindow,
  delivery: TimeWindow,
  /** Minutes until the rider arrives, while a rider is on the way. */
  etaMinutes: z.int().min(0).max(600).nullable(),
  /** 0–1, for the list's progress bar. */
  progress: z.number().min(0).max(1),
  myRating: z.int().min(1).max(5).nullable(),
  deliveredAt: Instant.nullable(),
});
export type OrderSummary = z.infer<typeof OrderSummary>;

export const OrderLine = z.object({
  name: z.string().max(80),
  service: ServiceKey,
  quantity: z.int().min(1).max(99),
  lineTotal: Paisa,
});

export const OrderEvent = z.object({
  status: OrderStatus,
  at: Instant,
});

export const OrderDetail = OrderSummary.extend({
  lines: z.array(OrderLine).max(100),
  events: z.array(OrderEvent).max(40),
  bill: z.object({
    subtotal: Paisa,
    deliveryFee: Paisa,
    expressFee: Paisa,
    discount: Paisa,
    credit: Paisa,
    total: Paisa,
    promoCode: z.string().max(30).nullable(),
  }),
  payment: z.object({ kind: PaymentKind, label: z.string().max(60), paid: z.boolean() }),
  address: z.object({ label: z.string().max(40), area: z.string().max(60) }),
  rider: RiderCard.nullable(),
  /** Shown to the customer only while the order is out for delivery. */
  deliveryCode: z
    .string()
    .regex(/^\d{4}$/)
    .nullable(),
  /** Free cancellation ends once a rider is on the way. */
  canCancel: z.boolean(),
  canReschedule: z.boolean(),
});
export type OrderDetail = z.infer<typeof OrderDetail>;

export const OrderList = z.object({
  items: z.array(OrderSummary).max(50),
  nextCursor: z.string().max(100).nullable(),
});
export type OrderList = z.infer<typeof OrderList>;

export const OrderListQuery = z.strictObject({
  state: z.enum(['active', 'past']),
  cursor: z.string().max(100).optional(),
});

/** Live position for the tracking map, on the map's 0–1 grid until real maps arrive. */
export const Tracking = z.object({
  orderId: Id,
  number: OrderNumber,
  status: OrderStatus,
  etaMinutes: z.int().min(0).max(600),
  route: z
    .array(z.tuple([z.number(), z.number()]))
    .min(2)
    .max(200),
  /** How far along the route the rider is, 0–1. */
  progress: z.number().min(0).max(1),
  rider: RiderCard,
  deliveryCode: z.string().regex(/^\d{4}$/),
});
export type Tracking = z.infer<typeof Tracking>;

export const RescheduleOrder = z.strictObject({ slotId: Id, day: z.iso.date() });

export const IssueType = z.enum(['missing', 'damaged', 'stain', 'late']);
export type IssueType = z.infer<typeof IssueType>;

export const CreateIssue = z.strictObject({
  type: IssueType,
  item: z.string().trim().min(1).max(80),
  description: z.string().trim().max(1000),
  photoCount: z.int().min(0).max(6),
});
export type CreateIssue = z.infer<typeof CreateIssue>;

export const IssueTicket = z.object({
  ticketNumber: z.string().max(20),
  replyWithinHours: z.int().min(1).max(72),
});
export type IssueTicket = z.infer<typeof IssueTicket>;

export const Compliment = z.enum(['on_time', 'friendly', 'careful', 'packaging']);
export type Compliment = z.infer<typeof Compliment>;

export const CreateRating = z.strictObject({
  stars: z.int().min(1).max(5),
  compliments: z.array(Compliment).max(Compliment.options.length),
  /** 100% goes to the rider. */
  tip: Paisa.max(500_000),
});
export type CreateRating = z.infer<typeof CreateRating>;
