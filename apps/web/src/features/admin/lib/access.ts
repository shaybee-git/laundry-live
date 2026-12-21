import type { AdminMe, AdminPermission } from '@dhulai/contracts';

/** What a page needs: a permission, main admin only, or any admin (null). */
export type Access = AdminPermission | 'main' | null;

/**
 * Whether this admin may open a page. Only for showing and hiding UI: the API
 * checks every request again (CLAUDE.md §0.2, default deny).
 */
export function canOpen(me: AdminMe | undefined, access: Access): boolean {
  if (!me) return false;
  if (me.role === 'main_admin') return true;
  if (access === null) return true;
  if (access === 'main') return false;
  return me.permissions.includes(access);
}
