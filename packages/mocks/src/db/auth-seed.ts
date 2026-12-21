import type { OpsState } from './ops-state';
import { ME } from './seed';

/** Customer accounts and partner (rider, laundry partner) accounts are separate. */
export type Audience = 'customer' | 'partner';

/**
 * One sign-in account. The mock keeps the password in memory for this dev
 * session only; the real API stores an Argon2id hash and never the password.
 */
export interface AccountRecord {
  id: string;
  audience: Audience;
  /** E.164, unique per audience. */
  phone: string;
  /** Lower-case, unique per audience; verified by an emailed code at sign-up. */
  email: string;
  password: string;
  riderId: string | null;
  vendorId: string | null;
  failedSignIns: number;
  lockedUntil: number;
}

/** Sign-up details kept until the emailed code is checked; no account exists yet. */
export interface PendingSignUp {
  audience: Audience;
  phone: string;
  email: string;
  password: string;
  attempts: number;
  sentAt: number;
}

export interface ResetLink {
  token: string;
  accountId: string;
  expiresAt: number;
}

/** What the mock "sent" by email, so dev builds can open it without a mailbox. */
export interface SentEmail {
  audience: Audience;
  email: string;
  kind: 'sign_up_code' | 'reset_link';
  value: string;
}

export interface AuthState {
  accounts: AccountRecord[];
  pending: PendingSignUp[];
  resets: ResetLink[];
  outbox: SentEmail[];
}

/** The 6-digit code the mock email "sends" at sign-up; dev builds type it in for you. */
export const MOCK_EMAIL_CODE = '204821';
/** The password of every seeded mock account (dev only, documented in the README). */
export const MOCK_PASSWORD = 'Dhulai2026';

const emailOf = (name: string) =>
  `${name
    .toLowerCase()
    .replace(/[^a-z ]/g, '')
    .trim()
    .replace(/\s+/g, '.')}@example.com`;

export function createAuthState(ops: OpsState): AuthState {
  const account = (
    id: string,
    audience: Audience,
    phone: string,
    email: string,
    links: { riderId?: string; vendorId?: string } = {},
  ): AccountRecord => ({
    id,
    audience,
    phone,
    email,
    password: MOCK_PASSWORD,
    riderId: links.riderId ?? null,
    vendorId: links.vendorId ?? null,
    failedSignIns: 0,
    lockedUntil: 0,
  });
  return {
    accounts: [
      account(ME.id, 'customer', ME.phone, emailOf(ME.name)),
      ...ops.riders.map((rider) =>
        account(`acct-${rider.id}`, 'partner', rider.phone, emailOf(rider.name), {
          riderId: rider.id,
        }),
      ),
      ...ops.vendors.map((vendor) =>
        account(`acct-${vendor.id}`, 'partner', vendor.phone, emailOf(vendor.shopName), {
          vendorId: vendor.id,
        }),
      ),
    ],
    pending: [],
    resets: [],
    outbox: [],
  };
}
