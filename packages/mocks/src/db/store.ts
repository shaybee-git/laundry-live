import type {
  AdminCatalogItem,
  Address,
  AppNotification,
  CareChip,
  CareProfile,
  ChatMessage,
  Fabric,
  LedgerEntry,
  OrderDetail,
  QuoteStatus,
  ServiceKey,
} from '@dhulai/contracts';
import { seedId } from '../lib/ids';
import { rs } from '../lib/money';
import { addHours, karachiDay, karachiInstant, minutesAgo } from '../lib/time';
import { type AdminWebState, createAdminWebState } from './admin-web-seed';
import { type AuthState, createAuthState } from './auth-seed';
import { createOps } from './ops-seed';
import type { OpsState } from './ops-state';
import { order, window } from './order-builder';
import { slotId } from './pricing';
import {
  ADDRESSES,
  CARE_PROFILE,
  ITEMS,
  SERVICES,
  ME,
  DELIVERY_CODE,
  PAYMENT_METHODS,
  chatOpening,
  itemId,
  ledger,
  notifications,
  wallet,
} from './seed';

export interface StoredLine {
  id: string;
  service: ServiceKey;
  quantity: number;
  itemId: string | null;
  custom: {
    name: string;
    fabric: Fabric;
    notes: string;
    status: QuoteStatus;
    quotedPrice: number | null;
    /** When the simulated admin sends the quote. */
    quoteAt: number;
  } | null;
}

export interface ChatState {
  messages: ChatMessage[];
  replyIndex: number;
  /** A rider reply waiting to arrive, and when the typing dots start. */
  pending: { typingAt: number; replyAt: number; text: string } | null;
}

export interface MockState {
  auth: AuthState;
  basket: {
    lines: StoredLine[];
    promoCode: string | null;
    express: boolean;
    care: CareChip[];
    addressId: string | null;
    slot: { day: string; slotId: string } | null;
    useCredit: boolean;
    updatedAt: string;
  };
  orders: OrderDetail[];
  trackingStartedAt: Map<string, number>;
  chats: Map<string, ChatState>;
  notifications: AppNotification[];
  wallet: ReturnType<typeof wallet>;
  ledger: LedgerEntry[];
  care: CareProfile;
  name: string;
  orderUpdates: boolean;
  clubMember: boolean;
  addresses: Address[];
  paymentMethods: typeof PAYMENT_METHODS;
  idempotency: Map<string, unknown>;
  nextOrderNumber: number;
  nextTicket: number;
  /** The catalogue, editable from the Admin app. */
  items: AdminCatalogItem[];
  ops: OpsState;
  /** Admin web pages: customers, promotions, partner stats, ledger. */
  web: AdminWebState;
}

/**
 * Mock behaviour that is not data. On one device there is no admin, so a
 * simulated admin quotes custom pieces; the shared mock server turns that off
 * so a real admin in the Admin app sends the quote.
 */
export const behaviour = { autoQuote: true };

const turnaroundOf = (prices: AdminCatalogItem['prices']): 24 | 48 | 72 => {
  const hours = SERVICES.filter((s) => prices[s.key] !== undefined).map((s) => s.turnaroundHours);
  const longest = Math.max(24, ...hours);
  return longest >= 72 ? 72 : longest >= 48 ? 48 : 24;
};

export const ORDER_IDS = {
  outForDelivery: seedId('order-10483'),
  awaitingPickup: seedId('order-10484'),
  suit: seedId('order-10482'),
  towels: seedId('order-10481'),
  cancelled: seedId('order-10470'),
  ironing: seedId('order-10467'),
} as const;

function seedOrders(now: number): OrderDetail[] {
  const today = karachiDay(0, now);
  const line = (name: string, service: ServiceKey, quantity: number, price: number) => ({
    name,
    service,
    quantity,
    lineTotal: rs(price) * quantity,
  });

  // 12 pieces, Rs 1,460: the prototype's out-for-delivery sample.
  const outForDelivery = order(
    ORDER_IDS.outForDelivery,
    'DH-10483',
    'OUT_FOR_DELIVERY',
    [
      line('Shalwar kameez', 'laundry', 2, 180),
      line('Shirt', 'laundry', 6, 80),
      line('Trousers', 'laundry', 2, 100),
      line('Duvet cover', 'laundry', 1, 300),
      line('Kurta', 'laundry', 1, 120),
    ],
    {
      placedAt: minutesAgo(60 * 50, now),
      pickup: window(karachiDay(-2, now), '18:00', '20:00'),
      delivery: window(today, '18:00', '20:00'),
      etaMinutes: 18,
      deliveryCode: DELIVERY_CODE,
      events: [
        { status: 'PLACED', at: minutesAgo(60 * 50, now) },
        { status: 'PICKED_UP', at: minutesAgo(60 * 47, now) },
        { status: 'WASHING', at: minutesAgo(60 * 30, now) },
        { status: 'READY', at: minutesAgo(60 * 2, now) },
        { status: 'OUT_FOR_DELIVERY', at: minutesAgo(8, now) },
      ],
    },
  );

  const awaitingPickup = order(
    ORDER_IDS.awaitingPickup,
    'DH-10484',
    'RIDER_ASSIGNED',
    [
      line('Shirt', 'laundry', 2, 80),
      line('Kurta', 'laundry', 1, 120),
      line('Suit (2 pc)', 'dry_cleaning', 1, 600),
      line('Shirt', 'ironing', 4, 40),
    ],
    {
      placedAt: minutesAgo(40, now),
      pickup: window(today, '18:00', '20:00'),
      delivery: window(karachiDay(3, now), '18:00', '20:00'),
      promo: { code: 'FLAT50', discount: rs(50) },
      events: [
        { status: 'PLACED', at: minutesAgo(40, now) },
        { status: 'RIDER_ASSIGNED', at: minutesAgo(30, now) },
      ],
      canCancel: true,
      canReschedule: true,
    },
  );

  const delivered = (
    id: string,
    number: string,
    daysAgo: number,
    lines: OrderDetail['lines'],
    rating: number | null,
    discount = 0,
  ): OrderDetail => {
    const day = karachiDay(-daysAgo, now);
    const placed = karachiInstant(karachiDay(-daysAgo - 3, now), '10:00');
    return order(id, number, 'DELIVERED', lines, {
      placedAt: placed,
      pickup: window(karachiDay(-daysAgo - 3, now), '11:00', '13:00'),
      delivery: window(day, '18:00', '20:00'),
      deliveredAt: karachiInstant(day, '18:40'),
      myRating: rating,
      ...(discount ? { promo: { code: 'SAVE10', discount } } : {}),
      events: [
        { status: 'PLACED', at: placed },
        { status: 'PICKED_UP', at: karachiInstant(karachiDay(-daysAgo - 3, now), '12:10') },
        { status: 'DELIVERED', at: karachiInstant(day, '18:40') },
      ],
    });
  };

  const cancelledPlaced = karachiInstant(karachiDay(-24, now), '09:30');
  const cancelled = order(
    ORDER_IDS.cancelled,
    'DH-10470',
    'CANCELLED',
    [line('Lawn suit (3 pc)', 'dry_cleaning', 2, 450)],
    {
      placedAt: cancelledPlaced,
      pickup: window(karachiDay(-24, now), '14:00', '16:00'),
      delivery: window(karachiDay(-21, now), '14:00', '16:00'),
      rider: null,
      payment: { kind: 'card', label: 'Visa •••• 4417', paid: false },
      events: [
        { status: 'PLACED', at: cancelledPlaced },
        { status: 'CANCELLED', at: addHours(cancelledPlaced, 1) },
      ],
    },
  );

  return [
    outForDelivery,
    awaitingPickup,
    delivered(
      ORDER_IDS.suit,
      'DH-10482',
      9,
      [{ name: 'Suit (2 pc)', service: 'dry_cleaning', quantity: 1, lineTotal: rs(600) }],
      null,
      rs(60),
    ),
    delivered(
      ORDER_IDS.towels,
      'DH-10481',
      18,
      [
        { name: 'Towel', service: 'laundry', quantity: 3, lineTotal: rs(180) },
        { name: 'Dupatta', service: 'laundry', quantity: 3, lineTotal: rs(180) },
      ],
      5,
    ),
    cancelled,
    delivered(
      ORDER_IDS.ironing,
      'DH-10467',
      31,
      [{ name: 'Shirt', service: 'ironing', quantity: 14, lineTotal: rs(560) }],
      5,
    ),
  ];
}

function seedBasket(now: number): MockState['basket'] {
  const line = (key: string, service: ServiceKey, quantity: number): StoredLine => ({
    id: seedId(`line-${service}-${key}`),
    service,
    quantity,
    itemId: itemId(key),
    custom: null,
  });
  const today = karachiDay(0, now);
  return {
    lines: [
      line('shirt', 'laundry', 2),
      line('kurta', 'laundry', 1),
      line('suit', 'dry_cleaning', 1),
      line('shirt', 'ironing', 4),
    ],
    promoCode: 'FLAT50',
    express: false,
    care: [],
    addressId: ADDRESSES[0]?.id ?? null,
    slot: { day: today, slotId: slotId(today, '18:00') },
    useCredit: true,
    updatedAt: new Date(now).toISOString(),
  };
}

function createState(now = Date.now()): MockState {
  const ops = createOps(now, [ORDER_IDS.outForDelivery, ORDER_IDS.awaitingPickup]);
  return {
    auth: createAuthState(ops),
    basket: seedBasket(now),
    orders: seedOrders(now),
    trackingStartedAt: new Map(),
    chats: new Map([
      [ORDER_IDS.outForDelivery, { messages: chatOpening(), replyIndex: 0, pending: null }],
    ]),
    notifications: notifications({
      active: ORDER_IDS.outForDelivery,
      pending: ORDER_IDS.awaitingPickup,
      rate: ORDER_IDS.suit,
    }),
    wallet: wallet(),
    ledger: ledger(),
    care: { ...CARE_PROFILE },
    name: ME.name,
    orderUpdates: true,
    clubMember: false,
    addresses: [...ADDRESSES],
    paymentMethods: PAYMENT_METHODS,
    idempotency: new Map(),
    nextOrderNumber: 10485,
    nextTicket: 2041,
    items: ITEMS.map((item) => ({
      ...item,
      visible: true,
      turnaroundHours: turnaroundOf(item.prices),
      isNew: false,
    })),
    ops,
    web: createAdminWebState(now),
  };
}

/** The one mutable mock database. `resetMockState()` restores the seed. */
export let db: MockState = createState();

export function resetMockState(now = Date.now()): void {
  db = createState(now);
}
