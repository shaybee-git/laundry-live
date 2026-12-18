import type {
  Address,
  AppNotification,
  CareProfile,
  CatalogItem,
  ChatMessage,
  ClubPlan,
  Faq,
  ItemCategory,
  LedgerEntry,
  PaymentMethod,
  RiderCard,
  Service,
  ServiceKey,
} from '@dhulai/contracts';
import { seedId } from '../lib/ids';
import { rs } from '../lib/money';
import { minutesAgo } from '../lib/time';

/**
 * Lahore sample data, taken from the prototype (design/prototype/index.html).
 * Prices and plans are placeholders until the owner sets real ones in Admin.
 */

export const SERVICES: readonly Service[] = [
  { key: 'laundry', name: 'Laundry', title: 'Wash & Fold', turnaroundHours: 48, icon: 'wash' },
  {
    key: 'dry_cleaning',
    name: 'Dry Cleaning',
    title: 'Dry Cleaning',
    turnaroundHours: 72,
    icon: 'hanger',
  },
  { key: 'ironing', name: 'Ironing', title: 'Steam Ironing', turnaroundHours: 24, icon: 'iron' },
];

type ItemRow = [string, string, ItemCategory, string, number, number, number];
// [key, name, category, icon, laundry Rs, dry cleaning Rs, ironing Rs]; 0 = not offered.
const ITEM_ROWS: readonly ItemRow[] = [
  ['shirt', 'Shirt', 'men', 'shirt', 80, 220, 40],
  ['trousers', 'Trousers', 'men', 'pants', 100, 240, 50],
  ['kurta', 'Kurta', 'men', 'kurta', 120, 260, 50],
  ['shalwar-kameez', 'Shalwar kameez', 'men', 'kurta', 180, 380, 80],
  ['suit', 'Suit (2 pc)', 'men', 'suit', 0, 600, 150],
  ['lawn-suit', 'Lawn suit (3 pc)', 'women', 'kurta', 220, 450, 90],
  ['kameez', 'Kameez', 'women', 'shirt', 100, 240, 50],
  ['dupatta', 'Dupatta', 'women', 'leaf', 60, 150, 30],
  ['abaya', 'Abaya', 'women', 'suit', 180, 350, 70],
  ['bedsheet', 'Bedsheet', 'household', 'bed', 150, 0, 60],
  ['duvet-cover', 'Duvet cover', 'household', 'bed', 300, 0, 120],
  ['curtain', 'Curtain panel', 'household', 'layers', 250, 400, 100],
  ['towel', 'Towel', 'household', 'towel', 60, 0, 0],
];

export const ITEMS: readonly CatalogItem[] = ITEM_ROWS.map(
  ([key, name, category, icon, laundry, dry, iron]) => {
    const prices: Partial<Record<ServiceKey, number>> = {};
    if (laundry) prices.laundry = rs(laundry);
    if (dry) prices.dry_cleaning = rs(dry);
    if (iron) prices.ironing = rs(iron);
    return { id: seedId(`item-${key}`), name, category, icon, prices };
  },
);

export const itemId = (key: string): string => seedId(`item-${key}`);

export const FREE_DELIVERY_FROM = rs(1000);
export const DELIVERY_FEE = rs(150);
export const EXPRESS_FEE = rs(150);
export const EXPRESS_HOURS = 24;
export const REFERRAL_CREDIT = rs(120);

/** Typical price per custom piece before the admin quotes it. */
export const CUSTOM_RANGES: Readonly<Record<ServiceKey, { min: number; max: number }>> = {
  laundry: { min: rs(300), max: rs(800) },
  dry_cleaning: { min: rs(1500), max: rs(3000) },
  ironing: { min: rs(200), max: rs(500) },
};

/** Launch zones (master prompt §1). */
export const ZONES = [
  'Gulberg',
  'DHA',
  'Johar Town',
  'Model Town',
  'Cantt',
  'Garden Town',
  'Faisal Town',
  'Bahria Town',
] as const;

export const ADDRESSES: readonly Address[] = [
  {
    id: seedId('addr-home'),
    kind: 'home',
    label: 'Home',
    street: 'House 42, Main Boulevard',
    area: 'Gulberg III',
    city: 'Lahore',
    postcode: '54660',
    house: 'House 42',
    riderNote: 'Gate code 1947',
    location: { lat: 31.5204, lng: 74.3487 },
  },
  {
    id: seedId('addr-office'),
    kind: 'office',
    label: 'Office',
    street: 'Floor 5, Arfa Tower, Ferozepur Road',
    area: 'Johar Town',
    city: 'Lahore',
    postcode: '54600',
    house: 'Floor 5',
    riderNote: 'Ask at reception',
    location: { lat: 31.4697, lng: 74.2728 },
  },
  {
    id: seedId('addr-ammi'),
    kind: 'other',
    label: 'Ammi’s house',
    street: 'Street 7, DHA Phase 5',
    area: 'DHA',
    city: 'Lahore',
    postcode: '54792',
    house: 'House 18',
    riderNote: '',
    location: { lat: 31.4627, lng: 74.4083 },
  },
];

/** Places the address search can find (stands in for Google Places, Pakistan only). */
export const PLACES = [
  {
    title: 'Main Boulevard, Gulberg III',
    area: 'Gulberg III',
    postcode: '54660',
    zone: 'Gulberg',
    lat: 31.5204,
    lng: 74.3487,
  },
  {
    title: 'MM Alam Road, Gulberg II',
    area: 'Gulberg II',
    postcode: '54660',
    zone: 'Gulberg',
    lat: 31.5161,
    lng: 74.3517,
  },
  {
    title: 'Y Block, DHA Phase 3',
    area: 'DHA Phase 3',
    postcode: '54792',
    zone: 'DHA',
    lat: 31.4733,
    lng: 74.3807,
  },
  {
    title: 'Street 7, DHA Phase 5',
    area: 'DHA Phase 5',
    postcode: '54792',
    zone: 'DHA',
    lat: 31.4627,
    lng: 74.4083,
  },
  {
    title: 'Arfa Tower, Ferozepur Road',
    area: 'Johar Town',
    postcode: '54600',
    zone: 'Johar Town',
    lat: 31.4697,
    lng: 74.2728,
  },
  {
    title: 'Model Town Link Road',
    area: 'Model Town',
    postcode: '54700',
    zone: 'Model Town',
    lat: 31.4834,
    lng: 74.3263,
  },
  {
    title: 'Sarwar Road, Cantt',
    area: 'Cantt',
    postcode: '54810',
    zone: 'Cantt',
    lat: 31.5372,
    lng: 74.3853,
  },
  {
    title: 'Garden Town, Barkat Market',
    area: 'Garden Town',
    postcode: '54600',
    zone: 'Garden Town',
    lat: 31.5005,
    lng: 74.3197,
  },
  {
    title: 'Faisal Town, Block C',
    area: 'Faisal Town',
    postcode: '54770',
    zone: 'Faisal Town',
    lat: 31.4805,
    lng: 74.3051,
  },
  {
    title: 'Sector C, Bahria Town',
    area: 'Bahria Town',
    postcode: '53720',
    zone: 'Bahria Town',
    lat: 31.3695,
    lng: 74.1852,
  },
  {
    title: 'Raiwind Road, Thokar Niaz Baig',
    area: 'Thokar Niaz Baig',
    postcode: '53700',
    zone: null,
    lat: 31.4729,
    lng: 74.2402,
  },
] as const;

export const PAYMENT_METHODS: readonly PaymentMethod[] = [
  {
    id: seedId('pm-visa'),
    kind: 'card',
    label: 'Visa •••• 4417',
    detail: 'Saved · expires 08/29',
    brand: 'VISA',
    needsLinking: false,
  },
  {
    id: seedId('pm-wallet'),
    kind: 'wallet',
    label: 'Dhulai Wallet',
    detail: '2% cashback',
    brand: null,
    needsLinking: false,
  },
  {
    id: seedId('pm-jazzcash'),
    kind: 'jazzcash',
    label: 'JazzCash',
    detail: '0300 •••• 567',
    brand: null,
    needsLinking: false,
  },
  {
    id: seedId('pm-easypaisa'),
    kind: 'easypaisa',
    label: 'Easypaisa',
    detail: 'Link your wallet',
    brand: null,
    needsLinking: true,
  },
  {
    id: seedId('pm-apple-pay'),
    kind: 'apple_pay',
    label: 'Apple Pay',
    detail: 'Face ID to pay',
    brand: null,
    needsLinking: false,
  },
  {
    id: seedId('pm-google-pay'),
    kind: 'google_pay',
    label: 'Google Pay',
    detail: 'Pay with your Google account',
    brand: null,
    needsLinking: false,
  },
  {
    id: seedId('pm-cod'),
    kind: 'cod',
    label: 'Cash on delivery',
    detail: 'Pay the rider on return',
    brand: null,
    needsLinking: false,
  },
];

export const RIDER: RiderCard = {
  name: 'Bilal Ahmed',
  initials: 'BA',
  rating: 4.9,
  vehicle: 'Honda CD70',
};

export const ME = {
  id: seedId('user-ayesha'),
  name: 'Ayesha Khan',
  initials: 'AK',
  phone: '+923001234567',
  saved: rs(1250),
};

export const CARE_PROFILE: CareProfile = {
  detergent: 'sensitive',
  shirts: 'hangers',
  starch: 'light',
  fragranceFree: false,
  notes: 'Wash white kurtas separately',
};

export const CLUB_PLANS: readonly ClubPlan[] = [
  { id: seedId('plan-monthly'), period: 'monthly', price: rs(999), savingPercent: 0 },
  { id: seedId('plan-yearly'), period: 'yearly', price: rs(9590), savingPercent: 20 },
];

export const REFERRAL = { code: 'AYESHA200', give: rs(200), get: rs(200) };

export const PROMOS = [
  {
    code: 'FLAT50',
    kind: 'flat',
    headline: 'Rs 50',
    description: 'Flat Rs 50 off any order',
    firstOrderOnly: false,
  },
  {
    code: 'SAVE10',
    kind: 'percent',
    headline: '10%',
    description: '10% off subtotal, up to Rs 300',
    firstOrderOnly: false,
  },
  {
    code: 'FIRSTFREE',
    kind: 'free_delivery',
    headline: 'Free',
    description: 'Free pickup on first order',
    firstOrderOnly: true,
  },
] as const;

export const SAVE10 = { percent: 10, cap: rs(300) };
export const FLAT50 = rs(50);

export const wallet = () => ({
  balance: rs(1120),
  referralCredit: REFERRAL_CREDIT,
  cashbackPercent: 2,
  topUpAmounts: [rs(500), rs(1000), rs(2000), rs(5000)],
  autoTopUp: { enabled: true, amount: rs(1000), below: rs(300) },
});

export const ledger = (): LedgerEntry[] => [
  {
    id: seedId('ledger-1'),
    kind: 'order',
    title: 'Order DH-10484',
    at: minutesAgo(40),
    amount: -rs(990),
  },
  {
    id: seedId('ledger-2'),
    kind: 'top_up',
    title: 'Top up · Visa •••• 4417',
    at: minutesAgo(44),
    amount: rs(1000),
  },
  {
    id: seedId('ledger-3'),
    kind: 'referral',
    title: 'Referral · Sara joined',
    at: minutesAgo(60 * 26),
    amount: rs(200),
  },
  {
    id: seedId('ledger-4'),
    kind: 'order',
    title: 'Order DH-10482',
    at: minutesAgo(60 * 24 * 9),
    amount: -rs(540),
  },
  {
    id: seedId('ledger-5'),
    kind: 'cashback',
    title: 'Cashback',
    at: minutesAgo(60 * 24 * 9 - 5),
    amount: rs(11),
  },
];

export const notifications = (orders: {
  active: string;
  pending: string;
  rate: string;
}): AppNotification[] => [
  {
    id: seedId('note-1'),
    kind: 'order',
    icon: 'bike',
    title: 'Bilal is 6 min away',
    body: 'DH-10483 · out for delivery',
    at: minutesAgo(2),
    read: false,
    link: `/track/${orders.active}`,
  },
  {
    id: seedId('note-2'),
    kind: 'order',
    icon: 'check',
    title: 'Pickup confirmed',
    body: 'DH-10484 · 8 pieces counted',
    at: minutesAgo(14),
    read: false,
    link: `/order/${orders.pending}`,
  },
  {
    id: seedId('note-3'),
    kind: 'offer',
    icon: 'tag',
    title: 'Weekend offer',
    body: 'SAVE10 · 10% off until Sunday',
    at: minutesAgo(60),
    read: false,
    link: '/basket',
  },
  {
    id: seedId('note-4'),
    kind: 'order',
    icon: 'card',
    title: 'Payment received',
    body: 'Rs 990 · Visa •••• 4417',
    at: minutesAgo(120),
    read: true,
    link: `/order/${orders.pending}`,
  },
  {
    id: seedId('note-5'),
    kind: 'offer',
    icon: 'crown',
    title: 'Dhulai Club',
    body: 'Your first month is on us',
    at: minutesAgo(60 * 26),
    read: true,
    link: '/club',
  },
  {
    id: seedId('note-6'),
    kind: 'order',
    icon: 'star',
    title: 'Rate your last order',
    body: 'DH-10482 · Dry Cleaning',
    at: minutesAgo(60 * 27),
    read: true,
    link: `/rate/${orders.rate}`,
  },
];

export const chatOpening = (): ChatMessage[] => [
  {
    id: seedId('chat-1'),
    from: 'rider',
    text: 'Assalam o alaikum! I’ve collected your clothes from the facility and I’m heading your way.',
    at: minutesAgo(6),
    read: true,
  },
  { id: seedId('chat-2'), from: 'me', text: 'Great, thank you!', at: minutesAgo(5), read: true },
  {
    id: seedId('chat-3'),
    from: 'rider',
    text: 'Should I ring the bell or call you?',
    at: minutesAgo(4),
    read: true,
  },
];

/** What the rider answers, in turn, when the customer writes. */
export const RIDER_REPLIES = [
  'Okay, noted. I’ll be there in a few minutes.',
  'No problem, I’ll call when I reach the gate.',
  'Understood. Your clothes are packed and safe with me.',
] as const;

export const FAQS: readonly Faq[] = [
  {
    id: seedId('faq-1'),
    question: 'How does pickup work?',
    answer:
      'Pick a slot. Your rider counts every piece with you in the app, photographs the bag and brings it back in the delivery slot you chose.',
  },
  {
    id: seedId('faq-2'),
    question: 'How can I pay?',
    answer: 'Card, JazzCash, Easypaisa or Apple Pay when you order, or cash on delivery.',
  },
  {
    id: seedId('faq-3'),
    question: 'Can I use more than one promo code?',
    answer: 'One code per order. We put the one that saves you most at the top.',
  },
  {
    id: seedId('faq-4'),
    question: 'What if something is damaged?',
    answer:
      'Report it within 48 hours from the order page with a photo. Every order has damage cover.',
  },
  {
    id: seedId('faq-5'),
    question: 'Can I change my slot?',
    answer: 'Yes, from the order page up to one hour before pickup.',
  },
];

/** The tracking route on the map drawing, as 0–1 fractions of its width and height. */
const TRACK_ROUTE_PX: readonly (readonly [number, number])[] = [
  [24, 520],
  [24, 404],
  [134, 404],
  [134, 304],
  [244, 304],
  [244, 204],
  [354, 204],
];
export const TRACK_ROUTE: readonly (readonly [number, number])[] = TRACK_ROUTE_PX.map(
  ([x, y]) => [x / 900, y / 1300] as const,
);

/** How long the simulated rider takes to reach the door. */
export const TRACK_DURATION_MS = 22_000;
export const TRACK_START_ETA = 18;
export const DELIVERY_CODE = '4821';
/** The mock OTP. Never shown in the app; documented in the package README for testers. */
export const MOCK_OTP = '4821';
