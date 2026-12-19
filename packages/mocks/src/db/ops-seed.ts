import {
  AdminPermission,
  type OrderDetail,
  type OrderStatus,
  type PaymentKind,
  type ServiceKey,
} from '@dhulai/contracts';
import { seedId } from '../lib/ids';
import { rs } from '../lib/money';
import { addHours, karachiDay, karachiInstant, minutesAgo } from '../lib/time';
import { order, window } from './order-builder';
import type { OpsState, OrderOps, RiderRecord } from './ops-state';
import { ME } from './seed';

/**
 * Operations sample data from the prototype (riders, Sparkle Laundry, the
 * admin, other customers' orders). Order numbers use DH-; figures are
 * placeholders until real data arrives.
 */

export const OPS_IDS = {
  bilal: seedId('rider-bilal'),
  ali: seedId('rider-ali'),
  zain: seedId('rider-zain'),
  kamran: seedId('rider-kamran'),
  usman: seedId('rider-usman'),
  faisal: seedId('rider-faisal'),
  imran: seedId('rider-imran'),
  sparkle: seedId('vendor-sparkle'),
  hamza: seedId('admin-hamza'),
} as const;

/** The code the mock email "sends" to admins (six digits, O3). */
export const MOCK_ADMIN_OTP = '482913';

const DAY_PATTERN = [rs(1950), rs(2560), rs(1670), rs(2340), rs(2780), rs(3560), rs(2900)];

/** Monday = 0 in Asia/Karachi. */
export function karachiWeekday(now = Date.now()): number {
  const day = new Date(`${karachiDay(0, now)}T00:00:00Z`).getUTCDay();
  return (day + 6) % 7;
}

function rider(
  id: string,
  fields: Partial<RiderRecord> & Pick<RiderRecord, 'phone' | 'name' | 'zone' | 'status'>,
  now: number,
): RiderRecord {
  const today = karachiWeekday(now);
  return {
    id,
    riderCode: null,
    submittedAt: minutesAgo(60 * 24 * 200, now),
    faceMatchPercent: 98,
    decidedBy: 'Hamza R.',
    reason: null,
    cnic: null,
    vehicle: null,
    payout: null,
    documents: { selfie: true, cnicFront: true, cnicBack: true, licence: false },
    online: false,
    rating: null,
    trips: 0,
    cashHeld: 0,
    cashDeposited: 0,
    doneToday: 0,
    earningsToday: 0,
    weekBefore: DAY_PATTERN.slice(0, today),
    tips: 0,
    peakBonus: 0,
    point: [0.5, 0.5],
    distanceKm: 2,
    atFacility: false,
    ...fields,
  };
}

function riders(now: number): RiderRecord[] {
  const approved = { status: 'APPROVED' as const };
  return [
    rider(
      OPS_IDS.bilal,
      {
        ...approved,
        phone: '+923017740112',
        name: 'Bilal Ahmed',
        zone: 'Gulberg',
        riderCode: 'DR-1004',
        cnic: '35202-8812345-3',
        vehicle: 'Honda CD70 · LEB 1234',
        payout: { kind: 'jazzcash', account: '03017740112' },
        online: true,
        rating: 4.9,
        trips: 412,
        cashHeld: rs(540),
        doneToday: 6,
        earningsToday: rs(2350),
        tips: rs(750),
        peakBonus: rs(1800),
        point: [0.55, 0.22],
        distanceKm: 1.6,
      },
      now,
    ),
    rider(
      OPS_IDS.ali,
      {
        ...approved,
        phone: '+923004561203',
        name: 'Ali Raza',
        zone: 'Gulberg',
        riderCode: 'DR-1012',
        cnic: '35202-6623190-7',
        vehicle: 'Honda CD70 · LEA 3321',
        payout: { kind: 'easypaisa', account: '03004561203' },
        online: true,
        rating: 4.8,
        trips: 230,
        point: [0.28, 0.34],
        distanceKm: 1.1,
      },
      now,
    ),
    rider(
      OPS_IDS.zain,
      {
        ...approved,
        phone: '+923337080908',
        name: 'Zain Ali',
        zone: 'DHA',
        riderCode: 'DR-1008',
        cnic: '35201-5512098-7',
        vehicle: 'Yamaha YBR · LEC 552',
        payout: { kind: 'jazzcash', account: '03337080908' },
        online: true,
        rating: 4.9,
        trips: 288,
        cashHeld: rs(1230),
        point: [0.69, 0.72],
        distanceKm: 0.8,
      },
      now,
    ),
    rider(
      OPS_IDS.kamran,
      {
        ...approved,
        phone: '+923214500450',
        name: 'Kamran Masood',
        zone: 'Model Town',
        riderCode: 'DR-1015',
        cnic: '35202-7740021-9',
        vehicle: 'Honda 125 · LEA 908',
        payout: { kind: 'bank', account: 'PK36HABB0000001123456702' },
        online: true,
        rating: 4.7,
        trips: 351,
        point: [0.15, 0.81],
        distanceKm: 3.4,
        atFacility: true,
      },
      now,
    ),
    rider(
      OPS_IDS.usman,
      {
        status: 'PENDING',
        phone: '+923007317731',
        name: 'Usman Tariq',
        zone: 'Johar Town',
        submittedAt: minutesAgo(12, now),
        faceMatchPercent: 96,
        decidedBy: null,
        cnic: '35202-4471823-5',
        vehicle: 'Honda CD70 · LEB 4410',
        payout: { kind: 'easypaisa', account: '03007317731' },
      },
      now,
    ),
    rider(
      OPS_IDS.faisal,
      {
        status: 'PENDING',
        phone: '+923452190219',
        name: 'Faisal Khan',
        zone: 'Cantt',
        submittedAt: minutesAgo(60, now),
        faceMatchPercent: 91,
        decidedBy: null,
        cnic: '35201-9031177-1',
        vehicle: 'Suzuki GD110 · LED 230',
        payout: { kind: 'jazzcash', account: '03452190219' },
      },
      now,
    ),
    rider(
      OPS_IDS.imran,
      {
        status: 'BANNED',
        phone: '+923028840884',
        name: 'Imran Saleem',
        zone: 'Gulberg',
        riderCode: 'DR-0981',
        reason: 'Repeated late deliveries',
        cnic: '35202-3390187-2',
        vehicle: 'Honda CD70',
        payout: { kind: 'jazzcash', account: '03028840884' },
        rating: 3.9,
        trips: 96,
      },
      now,
    ),
  ];
}

type Line = [name: string, service: ServiceKey, quantity: number, rupees: number];

interface OtherOrder {
  key: string;
  number: string;
  status: OrderStatus;
  lines: Line[];
  pay: PaymentKind;
  window: [string, string];
  ops: Partial<OrderOps> & Pick<OrderOps, 'customerName' | 'area' | 'address'>;
}

const PAY_LABEL: Partial<Record<PaymentKind, string>> = {
  card: 'Visa •••• 2290',
  cod: 'Cash on delivery',
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  wallet: 'Dhulai Wallet',
};

function otherOrders(): OtherOrder[] {
  const { bilal, ali, zain, kamran, sparkle } = OPS_IDS;
  const atShop = { vendorId: sparkle, riderId: bilal };
  return [
    {
      key: '10476',
      number: 'DH-10476',
      status: 'PLACED',
      lines: [
        ['Shirt', 'laundry', 6, 80],
        ['Kurta', 'laundry', 3, 120],
        ['Trousers', 'laundry', 2, 100],
      ],
      pay: 'cod',
      window: ['19:00', '21:00'],
      ops: { customerName: 'Usman Tariq', area: 'Model Town', address: '12 C Block, Model Town' },
    },
    {
      key: '10477',
      number: 'DH-10477',
      status: 'PLACED',
      lines: [
        ['Lawn suit (3 pc)', 'laundry', 2, 220],
        ['Dupatta', 'laundry', 3, 60],
      ],
      pay: 'easypaisa',
      window: ['20:00', '22:00'],
      ops: {
        customerName: 'Hira Saeed',
        area: 'Garden Town',
        address: '5 Barkat Market, Garden Town',
      },
    },
    {
      key: '10469',
      number: 'DH-10469',
      status: 'PICKUP_EN_ROUTE',
      lines: [
        ['Shirt', 'laundry', 12, 80],
        ['Shirt', 'ironing', 6, 40],
        ['Bedsheet', 'laundry', 2, 150],
      ],
      pay: 'card',
      window: ['16:00', '18:00'],
      ops: {
        customerName: 'Fatima Noor',
        area: 'Johar Town',
        address: '88 R1, Johar Town',
        riderId: zain,
        lateMinutes: 25,
      },
    },
    {
      key: '10475',
      number: 'DH-10475',
      status: 'RIDER_ASSIGNED',
      lines: [
        ['Suit (2 pc)', 'dry_cleaning', 2, 600],
        ['Abaya', 'dry_cleaning', 1, 350],
      ],
      pay: 'jazzcash',
      window: ['18:00', '20:00'],
      ops: {
        customerName: 'Sana Mir',
        area: 'DHA Phase 5',
        address: 'House 31, DHA Phase 5',
        riderId: ali,
      },
    },
    {
      key: '10478',
      number: 'DH-10478',
      status: 'RIDER_ASSIGNED',
      lines: [
        ['Kurta', 'laundry', 4, 120],
        ['Trousers', 'laundry', 2, 100],
      ],
      pay: 'cod',
      window: ['19:00', '21:00'],
      ops: {
        customerName: 'Imran Ali',
        area: 'Model Town',
        address: '41 G Block, Model Town',
        riderId: bilal,
        distanceKm: 3.1,
      },
    },
    {
      key: '10479',
      number: 'DH-10479',
      status: 'RIDER_ASSIGNED',
      lines: [['Shirt', 'ironing', 5, 40]],
      pay: 'easypaisa',
      window: ['20:00', '22:00'],
      ops: {
        customerName: 'Mehwish Rana',
        area: 'Garden Town',
        address: '9 Sher Shah Block, Garden Town',
        riderId: bilal,
        distanceKm: 4.2,
      },
    },
    {
      key: '10463',
      number: 'DH-10463',
      status: 'AT_LAUNDRY',
      lines: [
        ['Shirt', 'laundry', 4, 80],
        ['Trousers', 'laundry', 2, 100],
      ],
      pay: 'card',
      window: ['11:00', '13:00'],
      ops: {
        customerName: 'Hassan Raza',
        area: 'Gulberg II',
        address: '14 MM Alam Road, Gulberg II',
        vendorId: sparkle,
        riderId: kamran,
        careNotes: 'Fragrance-free · shirts on hangers',
      },
    },
    {
      key: '10461',
      number: 'DH-10461',
      status: 'WASHING',
      lines: [['Shirt', 'laundry', 9, 80]],
      pay: 'wallet',
      window: ['10:00', '12:00'],
      ops: {
        customerName: 'Sana Malik',
        area: 'Gulberg III',
        address: '7 Main Boulevard, Gulberg III',
        ...atShop,
        careNotes: 'Separate whites',
      },
    },
    {
      key: '10459',
      number: 'DH-10459',
      status: 'PRESSING',
      lines: [
        ['Shirt', 'laundry', 12, 80],
        ['Shirt', 'ironing', 6, 40],
        ['Bedsheet', 'laundry', 2, 150],
      ],
      pay: 'card',
      window: ['09:00', '11:00'],
      ops: {
        customerName: 'Farah Naz',
        area: 'Gulberg I',
        address: '22 Jail Road, Gulberg I',
        ...atShop,
        careNotes: 'Light starch',
      },
    },
    {
      key: '10455',
      number: 'DH-10455',
      status: 'READY',
      lines: [['Suit (2 pc)', 'dry_cleaning', 4, 600]],
      pay: 'cod',
      window: ['09:00', '11:00'],
      ops: {
        customerName: 'Omar Sheikh',
        area: 'Gulberg III',
        address: '3 Hali Road, Gulberg III',
        ...atShop,
        distanceKm: 0.9,
      },
    },
  ];
}

const FACILITY_STATUSES: readonly OrderStatus[] = ['AT_LAUNDRY', 'WASHING', 'PRESSING', 'READY'];

function buildOther(spec: OtherOrder, now: number): [OrderDetail, OrderOps] {
  const atShop = FACILITY_STATUSES.includes(spec.status);
  const pickupDay = karachiDay(atShop ? -1 : 0, now);
  const pickup = window(pickupDay, spec.window[0], spec.window[1]);
  const placedAt = addHours(pickup.start, -5);
  const lines = spec.lines.map(([name, service, quantity, price]) => ({
    name,
    service,
    quantity,
    lineTotal: rs(price) * quantity,
  }));
  const detail = order(seedId(`order-${spec.key}`), spec.number, spec.status, lines, {
    placedAt,
    pickup,
    delivery: window(karachiDay(atShop ? 0 : 2, now), '18:00', '20:00'),
    rider: null,
    payment: { kind: spec.pay, label: PAY_LABEL[spec.pay] ?? spec.pay, paid: spec.pay !== 'cod' },
    address: { label: 'Home', area: spec.ops.area },
    events: [
      { status: 'PLACED', at: placedAt },
      ...(spec.status === 'PLACED' ? [] : [{ status: spec.status, at: minutesAgo(30, now) }]),
    ],
  });
  const ops: OrderOps = {
    contactNote: 'Call on arrival',
    hasGateCode: false,
    riderId: null,
    vendorId: null,
    bagTag: atShop ? `DH-2${spec.key.slice(1)}` : null,
    bagPhotos: 0,
    arrived: null,
    codeAttempts: 0,
    careNotes: '',
    due: karachiInstant(karachiDay(0, now), atShop ? '21:00' : '20:00'),
    lateMinutes: null,
    distanceKm: 2.2,
    point: [0.46, 0.5],
    ...spec.ops,
  };
  return [detail, ops];
}

/** Ops facts for the customer app user's own seeded orders. */
export function customerOrderOps(now: number): OrderOps {
  return {
    customerName: ME.name,
    area: 'Gulberg III',
    address: 'House 42, Main Boulevard, Gulberg III',
    contactNote: 'Gate code 1947 · call on arrival',
    hasGateCode: true,
    riderId: OPS_IDS.bilal,
    vendorId: OPS_IDS.sparkle,
    bagTag: null,
    bagPhotos: 0,
    arrived: null,
    codeAttempts: 0,
    careNotes: 'Fragrance-free · shirts on hangers',
    due: karachiInstant(karachiDay(3, now), '18:00'),
    lateMinutes: null,
    distanceKm: 1.2,
    point: [0.46, 0.5],
  };
}

export function createOps(now: number, customerOrderIds: readonly string[]): OpsState {
  const built = otherOrders().map((spec) => buildOther(spec, now));
  const orderOps = new Map<string, OrderOps>(built.map(([o, ops]) => [o.id, ops]));
  for (const id of customerOrderIds) orderOps.set(id, customerOrderOps(now));
  return {
    riders: riders(now),
    vendors: [
      {
        id: OPS_IDS.sparkle,
        phone: '+923215571200',
        shopName: 'Sparkle Laundry',
        area: 'Gulberg',
        address: 'Main Market, Gulberg',
        staff: [
          { name: 'Rashid Mehmood', role: 'owner' },
          { name: 'Asif Iqbal', role: 'staff' },
          { name: 'Nadia Bibi', role: 'staff' },
        ],
        payoutLabel: 'HBL •••• 2201',
        earnedToday: rs(6420),
      },
    ],
    admins: [
      {
        id: OPS_IDS.hamza,
        email: 'hamza@dhulai.pk',
        name: 'Hamza Rauf',
        shortName: 'Hamza R.',
        role: 'main_admin',
        permissions: [...AdminPermission.options],
        lastSignInAt: minutesAgo(5, now),
      },
    ],
    orders: built.map(([o]) => o),
    orderOps,
    quotes: [
      {
        id: seedId('quote-lehenga'),
        customerName: 'Mehwish A.',
        name: 'Bridal lehenga',
        service: 'dry_cleaning',
        notes: 'Heavy embroidery, dupatta included',
        estimate: rs(2500),
        quoted: null,
        photoCount: 2,
      },
      {
        id: seedId('quote-jacket'),
        customerName: 'Ali R.',
        name: 'Leather jacket',
        service: 'dry_cleaning',
        notes: 'Suede collar, small stain on sleeve',
        estimate: rs(1800),
        quoted: rs(1800),
        photoCount: 1,
      },
    ],
    uploads: new Map(),
    partnerOtp: null,
    adminOtp: null,
    settings: {
      freeDeliveryFrom: rs(1000),
      deliveryFee: rs(150),
      expressFee: rs(150),
      commissionPercent: 12,
      cancellationFee: rs(100),
      damageClaimHours: 48,
    },
    audit: [],
    extraRevenueToday: rs(186_400),
    nextRiderCode: 2081,
    nextVendorTicket: 5120,
  };
}
