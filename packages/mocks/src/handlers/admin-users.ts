import { API_ROUTES, AdminUser, AdminUserList, InviteAdmin, UpdateAdmin } from '@dhulai/contracts';
import { http, HttpResponse } from 'msw';
import type { AdminRecord } from '../db/ops-state';
import { db } from '../db/store';
import { newId } from '../lib/ids';
import { apiError, guard, mockUrl, readBody, respond } from '../lib/http';
import { paramOf, requireAdmin } from '../lib/roles';
import { audit } from './admin-ops';

/** At most two main admins, and always at least one (owner decision O5). */
export const MAIN_ADMIN_LIMIT = 2;

const view = (admin: AdminRecord) => ({
  id: admin.id,
  name: admin.name,
  email: admin.email,
  role: admin.role,
  permissions: admin.permissions,
  lastSignInAt: admin.lastSignInAt,
});

const mainCount = () => db.ops.admins.filter((admin) => admin.role === 'main_admin').length;

const shortNameOf = (name: string) => {
  const [first, last] = name.split(/\s+/);
  return last ? `${first} ${last.charAt(0)}.` : (first ?? name);
};

export const adminUserHandlers = [
  http.get(
    mockUrl(API_ROUTES.adminUsers),
    guard(({ request }) => {
      // Only main admins manage admins (O4).
      if (requireAdmin(request).role !== 'main_admin')
        return apiError('FORBIDDEN', 'Only a main admin can manage admins.');
      return respond(AdminUserList, {
        items: db.ops.admins.map(view),
        mainAdminLimit: MAIN_ADMIN_LIMIT,
      });
    }),
  ),

  http.post(
    mockUrl(API_ROUTES.adminUsers),
    guard(async ({ request }) => {
      const caller = requireAdmin(request);
      if (caller.role !== 'main_admin')
        return apiError('FORBIDDEN', 'Only a main admin can manage admins.');
      const input = await readBody(request, InviteAdmin);
      const email = input.email.toLowerCase();
      if (db.ops.admins.some((admin) => admin.email === email)) {
        return apiError('CONFLICT', 'That email is already an admin.');
      }
      if (input.role === 'main_admin' && mainCount() >= MAIN_ADMIN_LIMIT) {
        return apiError('CONFLICT', `There can be at most ${MAIN_ADMIN_LIMIT} main admins.`);
      }
      const admin: AdminRecord = {
        id: newId(),
        email,
        name: input.name,
        shortName: shortNameOf(input.name),
        role: input.role,
        permissions: input.permissions,
        lastSignInAt: null,
      };
      db.ops.admins.push(admin);
      audit(caller, 'admin.invite', admin.id, '', `${admin.role}: ${admin.permissions.join(',')}`);
      return respond(AdminUser, view(admin), 201);
    }),
  ),

  http.patch(
    mockUrl(API_ROUTES.adminUser),
    guard(async ({ request, params }) => {
      const caller = requireAdmin(request);
      if (caller.role !== 'main_admin')
        return apiError('FORBIDDEN', 'Only a main admin can manage admins.');
      const admin = db.ops.admins.find((a) => a.id === paramOf(params, 'adminId'));
      if (!admin) return apiError('NOT_FOUND', 'Admin not found.');
      const input = await readBody(request, UpdateAdmin);
      if (input.role === 'main_admin' && admin.role !== 'main_admin') {
        if (mainCount() >= MAIN_ADMIN_LIMIT) {
          return apiError('CONFLICT', `There can be at most ${MAIN_ADMIN_LIMIT} main admins.`);
        }
      }
      if (input.role === 'sub_admin' && admin.role === 'main_admin' && mainCount() <= 1) {
        return apiError('CONFLICT', 'Dhulai needs at least one main admin.');
      }
      const before = `${admin.role}: ${admin.permissions.join(',')}`;
      if (input.role) admin.role = input.role;
      if (input.permissions) admin.permissions = input.permissions;
      // In the real API, changing someone's rights ends their sessions (O6).
      audit(
        caller,
        'admin.update',
        admin.id,
        before,
        `${admin.role}: ${admin.permissions.join(',')}`,
      );
      return respond(AdminUser, view(admin));
    }),
  ),

  http.delete(
    mockUrl(API_ROUTES.adminUser),
    guard(({ request, params }) => {
      const caller = requireAdmin(request);
      if (caller.role !== 'main_admin')
        return apiError('FORBIDDEN', 'Only a main admin can manage admins.');
      const admin = db.ops.admins.find((a) => a.id === paramOf(params, 'adminId'));
      if (!admin) return apiError('NOT_FOUND', 'Admin not found.');
      if (admin.id === caller.id) return apiError('CONFLICT', 'You can’t remove yourself.');
      if (admin.role === 'main_admin' && mainCount() <= 1) {
        return apiError('CONFLICT', 'Dhulai needs at least one main admin.');
      }
      db.ops.admins = db.ops.admins.filter((a) => a.id !== admin.id);
      audit(caller, 'admin.remove', admin.id, admin.email, '');
      return new HttpResponse(null, { status: 204 });
    }),
  ),
];
