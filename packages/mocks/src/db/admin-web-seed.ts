import type { AdminLedgerEntry, AdminPromotion, CustomerSegment } from '@dhulai/contracts';
import { seedId } from '../lib/ids';
import { rs } from '../lib/money';
import { karachiDay, minutesAgo } from '../lib/time';
import { OPS_IDS } from './ops-seed';
import { ME } from './seed';

/**
 * Sample data behind the admin web pages the Admin app does not have
 * (customers, promotions, laundry partners, ledger). Live values, such as the
 * signed-in customer's orders or cash deposits, are added by the handlers.
 */

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  area: string;
  orders: number;
  spent: number;
  walletBalance: number;
  /** Days since the last order; null when they have never ordered. */
  lastOrderDaysAgo: number | null;
  segment: CustomerSegment;
  blocked: boolean;
}

export interface PartnerStats {
  capacity: number;
  onTimePercent: number;
  rating: number;
  payoutDue: number;
}

export interface AdminWebState {
  customers: CustomerRecord[];
  promotions: AdminPromotion[];
  partnerStats: Map<string, PartnerStats>;
  /** Money movements before this mock session started. */
  ledger: AdminLedgerEntry[];
}

const customer = (
  key: string,
  name: string,
  phone: string,
  area: string,
  stats: Omit<CustomerRecord, 'id' | 'name' | 'phone' | 'area' | 'blocked'>,
): CustomerRecord => ({ id: seedId(`user-${key}`), name, phone, area, blocked: false, ...stats });

function customers(): CustomerRecord[] {
  return [
    {
      id: ME.id,
      name: ME.name,
      phone: ME.phone,
      area: 'Gulberg III',
      orders: 0,
      spent: 0,
      walletBalance: rs(1120),
      lastOrderDaysAgo: null,
      segment: 'loyal',
      blocked: false,
    },
    customer('usman', 'Usman Tariq', '+923004561731', 'Model Town', {
      orders: 14,
      spent: rs(18_640),
      walletBalance: rs(0),
      lastOrderDaysAgo: 0,
      segment: 'loyal',
    }),
    customer('hira', 'Hira Saeed', '+923214470022', 'Garden Town', {
      orders: 2,
      spent: rs(1_480),
      walletBalance: rs(200),
      lastOrderDaysAgo: 0,
      segment: 'new',
    }),
    customer('mehwish', 'Mehwish Rana', '+923335512090', 'Garden Town', {
      orders: 31,
      spent: rs(62_300),
      walletBalance: rs(2_450),
      lastOrderDaysAgo: 1,
      segment: 'high_value',
    }),
    customer('hassan', 'Hassan Raza', '+923018877123', 'DHA Phase 5', {
      orders: 9,
      spent: rs(11_920),
      walletBalance: rs(0),
      lastOrderDaysAgo: 3,
      segment: 'loyal',
    }),
    customer('sana', 'Sana Javed', '+923451230987', 'Johar Town', {
      orders: 6,
      spent: rs(7_310),
      walletBalance: rs(0),
      lastOrderDaysAgo: 46,
      segment: 'at_risk',
    }),
    customer('omar', 'Omar Farooq', '+923007766554', 'Cantt', {
      orders: 22,
      spent: rs(48_900),
      walletBalance: rs(1_000),
      lastOrderDaysAgo: 4,
      segment: 'high_value',
    }),
    customer('zara', 'Zara Ahmed', '+923124400311', 'Gulberg II', {
      orders: 1,
      spent: rs(760),
      walletBalance: rs(0),
      lastOrderDaysAgo: 2,
      segment: 'new',
    }),
    customer('bilqees', 'Bilqees Akhtar', '+923216655441', 'Model Town', {
      orders: 4,
      spent: rs(3_980),
      walletBalance: rs(0),
      lastOrderDaysAgo: 61,
      segment: 'at_risk',
    }),
  ];
}

const promotion = (
  key: string,
  rest: Omit<AdminPromotion, 'id' | 'services'> & { services?: AdminPromotion['services'] },
): AdminPromotion => ({
  id: seedId(`promo-${key}`),
  services: ['laundry', 'dry_cleaning', 'ironing'],
  ...rest,
});

function promotions(now: number): AdminPromotion[] {
  return [
    promotion('flat50', {
      code: 'FLAT50',
      kind: 'flat',
      value: rs(50),
      maxDiscount: null,
      minOrder: rs(0),
      validUntil: karachiDay(40, now),
      usageLimit: null,
      used: 412,
      firstOrderOnly: false,
      active: true,
    }),
    promotion('save10', {
      code: 'SAVE10',
      kind: 'percent',
      value: 10,
      maxDiscount: rs(300),
      minOrder: rs(800),
      validUntil: karachiDay(20, now),
      usageLimit: 2_000,
      used: 1_284,
      firstOrderOnly: false,
      active: true,
    }),
    promotion('firstfree', {
      code: 'FIRSTFREE',
      kind: 'free_delivery',
      value: 0,
      maxDiscount: null,
      minOrder: rs(0),
      validUntil: karachiDay(90, now),
      usageLimit: null,
      used: 268,
      firstOrderOnly: true,
      active: true,
    }),
    promotion('eid25', {
      code: 'EID25',
      kind: 'percent',
      value: 25,
      maxDiscount: rs(500),
      minOrder: rs(1500),
      validUntil: karachiDay(-30, now),
      usageLimit: 500,
      used: 500,
      firstOrderOnly: false,
      services: ['dry_cleaning'],
      active: false,
    }),
  ];
}

function ledger(now: number): AdminLedgerEntry[] {
  const at = (minutes: number) => minutesAgo(minutes, now);
  const entry = (
    key: string,
    when: string,
    type: AdminLedgerEntry['type'],
    reference: string,
    method: string,
    amount: number,
  ): AdminLedgerEntry => ({
    id: seedId(`ledger-${key}`),
    at: when,
    type,
    reference,
    method,
    amount,
  });
  return [
    entry('1', at(290), 'partner_payout', 'Sparkle Laundry', 'HBL', -rs(38_240)),
    entry('2', at(250), 'wallet_topup', 'Ayesha K.', 'Visa', rs(1_000)),
    entry('3', at(205), 'order_payment', 'DH-10467', 'Visa', rs(990)),
    entry('4', at(170), 'refund', 'DH-10391', 'Card', -rs(1_950)),
    entry('5', at(120), 'order_payment', 'DH-10471', 'JazzCash', rs(2_100)),
    entry('6', at(75), 'order_payment', 'DH-10473', 'Cash · Zain', rs(1_240)),
    entry('7', at(30), 'order_payment', 'DH-10481', 'Easypaisa', rs(1_560)),
  ];
}

export function createAdminWebState(now: number): AdminWebState {
  return {
    customers: customers(),
    promotions: promotions(now),
    partnerStats: new Map([
      [OPS_IDS.sparkle, { capacity: 180, onTimePercent: 96, rating: 4.8, payoutDue: rs(92_600) }],
    ]),
    ledger: ledger(now),
  };
}
