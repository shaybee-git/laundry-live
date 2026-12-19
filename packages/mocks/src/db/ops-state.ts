import type {
  AdminPermission,
  AdminRole,
  AdminSettings,
  CustomQuoteRequest,
  OrderDetail,
  PartnerOtpPurpose,
  PartnerRole,
  PayoutAccount,
  RiderState,
  TaskKind,
  UploadKind,
  Zone,
} from '@dhulai/contracts';

/**
 * Operations data behind the Partner and Admin apps. It lives next to the
 * customer's data in one store, so a status change made in one app is what
 * the other apps read next (the mock cross-app loop of Phase 4).
 */

export interface RiderRecord {
  id: string;
  phone: string;
  name: string;
  zone: Zone | null;
  status: RiderState;
  riderCode: string | null;
  submittedAt: string | null;
  faceMatchPercent: number | null;
  decidedBy: string | null;
  /** Decline or ban reason. */
  reason: string | null;
  /** Stored encrypted in the real API (app-level encryption, Phase 8). */
  cnic: string | null;
  vehicle: string | null;
  payout: PayoutAccount | null;
  documents: { selfie: boolean; cnicFront: boolean; cnicBack: boolean; licence: boolean };
  online: boolean;
  rating: number | null;
  trips: number;
  cashHeld: number;
  /** Cash handed in at the hub today. */
  cashDeposited: number;
  doneToday: number;
  earningsToday: number;
  /** Monday-first earnings for the days before today this week. */
  weekBefore: number[];
  tips: number;
  peakBonus: number;
  /** Where the rider is on the stylised dispatch map, 0–1. */
  point: [number, number];
  distanceKm: number;
  atFacility: boolean;
}

export interface VendorRecord {
  id: string;
  phone: string;
  shopName: string;
  area: string;
  address: string;
  staff: { name: string; role: 'owner' | 'staff' }[];
  payoutLabel: string;
  earnedToday: number;
}

export interface AdminRecord {
  id: string;
  email: string;
  name: string;
  shortName: string;
  role: AdminRole;
  permissions: AdminPermission[];
  lastSignInAt: string | null;
}

/** Ops facts about one order that the customer's order view does not carry. */
export interface OrderOps {
  customerName: string;
  area: string;
  address: string;
  contactNote: string;
  hasGateCode: boolean;
  riderId: string | null;
  vendorId: string | null;
  bagTag: string | null;
  bagPhotos: number;
  /** Task kind the rider has slid "arrived" on. */
  arrived: TaskKind | null;
  /** Wrong delivery codes tried; locked after five. */
  codeAttempts: number;
  careNotes: string;
  due: string;
  lateMinutes: number | null;
  distanceKm: number;
  point: [number, number];
}

export interface AuditEntry {
  id: string;
  adminId: string;
  action: string;
  target: string;
  before: string;
  after: string;
  at: string;
}

export interface OpsState {
  riders: RiderRecord[];
  vendors: VendorRecord[];
  admins: AdminRecord[];
  /** Orders of customers other than the signed-in customer app user. */
  orders: OrderDetail[];
  orderOps: Map<string, OrderOps>;
  quotes: CustomQuoteRequest[];
  uploads: Map<string, { ownerId: string; kind: UploadKind }>;
  partnerOtp: {
    phone: string;
    role: PartnerRole;
    purpose: PartnerOtpPurpose;
    attempts: number;
    sentAt: number;
  } | null;
  adminOtp: { email: string; attempts: number; sentAt: number } | null;
  settings: AdminSettings;
  audit: AuditEntry[];
  /** Hidden-by-default revenue that sample dashboards start from. */
  extraRevenueToday: number;
  nextRiderCode: number;
  nextVendorTicket: number;
}
