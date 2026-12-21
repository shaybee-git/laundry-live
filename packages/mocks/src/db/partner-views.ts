import type { PayoutAccount, RiderProfile, VendorProfile } from '@dhulai/contracts';
import type { RiderRecord, VendorRecord } from './ops-state';

const PAYOUT_NAME: Readonly<Record<PayoutAccount['kind'], string>> = {
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  bank: 'Bank',
};

/** "JazzCash •••• 112": never the full account number in a response. */
export const payoutLabel = (payout: PayoutAccount | null): string | null =>
  payout ? `${PAYOUT_NAME[payout.kind]} •••• ${payout.account.slice(-3)}` : null;

export function riderView(rider: RiderRecord): RiderProfile {
  return {
    role: 'rider',
    id: rider.id,
    name: rider.name,
    zone: rider.zone,
    status: rider.status,
    riderCode: rider.riderCode,
    submittedAt: rider.submittedAt,
    faceMatchPercent: rider.faceMatchPercent,
    decidedBy: rider.decidedBy,
    declineReason: rider.status === 'DECLINED' || rider.status === 'BANNED' ? rider.reason : null,
    cnicVerified: rider.status === 'APPROVED' || rider.status === 'BANNED',
    vehicle: rider.vehicle,
    payoutLabel: payoutLabel(rider.payout),
    online: rider.online,
  };
}

export function vendorView(vendor: VendorRecord): VendorProfile {
  return {
    role: 'vendor',
    id: vendor.id,
    shopName: vendor.shopName,
    area: vendor.area,
    address: vendor.address,
    staff: vendor.staff,
    payoutLabel: vendor.payoutLabel,
  };
}
