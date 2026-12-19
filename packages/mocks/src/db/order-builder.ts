import type { OrderDetail, OrderStatus, ServiceKey, TimeWindow } from '@dhulai/contracts';
import { karachiInstant } from '../lib/time';
import { STATUS_PROGRESS } from './pricing';
import { RIDER } from './seed';

/** Seed-order helpers shared by the customer seed and the operations seed. */
export function window(day: string, start: string, end: string): TimeWindow {
  return { start: karachiInstant(day, start), end: karachiInstant(day, end) };
}

export function order(
  id: string,
  number: string,
  status: OrderStatus,
  lines: OrderDetail['lines'],
  {
    promo,
    ...extra
  }: Partial<OrderDetail> & {
    pickup: TimeWindow;
    delivery: TimeWindow;
    placedAt: string;
    promo?: { code: string; discount: number };
  },
): OrderDetail {
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const discount = promo?.discount ?? 0;
  const total = subtotal - discount;
  const pieces = lines.reduce((sum, line) => sum + line.quantity, 0);
  const services = [...new Set(lines.map((line) => line.service))];
  const serviceName: Record<ServiceKey, string> = {
    laundry: 'Wash & Fold',
    dry_cleaning: 'Dry Cleaning',
    ironing: 'Ironing',
  };
  const summary =
    lines.length === 1 && lines[0]
      ? `${lines[0].name} · ${serviceName[lines[0].service]}`
      : `${pieces} pieces · ${services.map((s) => serviceName[s]).join(', ')}`;
  return {
    id,
    number,
    status,
    pieces,
    total,
    summary,
    etaMinutes: null,
    progress: STATUS_PROGRESS[status],
    myRating: null,
    deliveredAt: null,
    lines,
    events: [{ status: 'PLACED', at: extra.placedAt }],
    bill: {
      subtotal,
      deliveryFee: 0,
      expressFee: 0,
      discount,
      credit: 0,
      total,
      promoCode: promo?.code ?? null,
    },
    payment: { kind: 'card', label: 'Visa •••• 4417', paid: true },
    address: { label: 'Home', area: 'Gulberg III' },
    rider: RIDER,
    deliveryCode: null,
    canCancel: false,
    canReschedule: false,
    ...extra,
  };
}
