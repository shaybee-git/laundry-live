import type { AdminPermission } from '@dhulai/contracts';
import type { AdminRecord, RiderRecord, VendorRecord } from '../db/ops-state';
import { db } from '../db/store';
import { apiError, MockHttpError } from './http';

/**
 * Mock sessions for the Partner and Admin apps. No real token exists until
 * Phase 6; the bearer value names who is calling so every route can check
 * role and ownership the way the real guards will.
 */
const PARTNER_PREFIX = 'mock-partner.';
const ADMIN_PREFIX = 'mock-admin.';

export const mockPartnerAuthorization = (partnerId: string): string =>
  `Bearer ${PARTNER_PREFIX}${partnerId}`;
export const mockAdminAuthorization = (adminId: string): string =>
  `Bearer ${ADMIN_PREFIX}${adminId}`;

function bearer(request: Request, prefix: string): string {
  const value = request.headers.get('authorization') ?? '';
  if (!value.startsWith(`Bearer ${prefix}`)) {
    throw new MockHttpError(apiError('UNAUTHENTICATED', 'Sign in to continue.'));
  }
  return value.slice(`Bearer ${prefix}`.length);
}

const forbidden = (message: string) => new MockHttpError(apiError('FORBIDDEN', message));

export type PartnerCaller =
  { role: 'rider'; rider: RiderRecord } | { role: 'vendor'; vendor: VendorRecord };

export function requirePartner(request: Request): PartnerCaller {
  const id = bearer(request, PARTNER_PREFIX);
  const rider = db.ops.riders.find((candidate) => candidate.id === id);
  if (rider) return { role: 'rider', rider };
  const vendor = db.ops.vendors.find((candidate) => candidate.id === id);
  if (vendor) return { role: 'vendor', vendor };
  throw new MockHttpError(apiError('UNAUTHENTICATED', 'Sign in to continue.'));
}

/** Rider routes: only approved, not banned (checked on every call). */
export function requireRider(request: Request): RiderRecord {
  const caller = requirePartner(request);
  if (caller.role !== 'rider') throw forbidden('Riders only.');
  if (caller.rider.status !== 'APPROVED') throw forbidden('Your rider account is not active.');
  return caller.rider;
}

export function requireVendor(request: Request): VendorRecord {
  const caller = requirePartner(request);
  if (caller.role !== 'vendor') throw forbidden('Laundry partners only.');
  return caller.vendor;
}

export function requireAdmin(request: Request, permission?: AdminPermission): AdminRecord {
  const id = bearer(request, ADMIN_PREFIX);
  const admin = db.ops.admins.find((candidate) => candidate.id === id);
  if (!admin) throw new MockHttpError(apiError('UNAUTHENTICATED', 'Sign in to continue.'));
  if (permission && !admin.permissions.includes(permission)) {
    throw forbidden('You do not have permission for this.');
  }
  return admin;
}

export function paramOf(params: Record<string, unknown>, name: string): string {
  const value = params[name];
  if (typeof value !== 'string' || value.length < 10 || value.length > 60) {
    throw new MockHttpError(apiError('NOT_FOUND', 'Not found.'));
  }
  return value;
}
