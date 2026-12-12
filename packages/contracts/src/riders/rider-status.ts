import { z } from 'zod';

/** Rider application: PENDING → APPROVED | DECLINED (§5.6). */
export const RiderApplicationStatus = z.enum(['PENDING', 'APPROVED', 'DECLINED']);
export type RiderApplicationStatus = z.infer<typeof RiderApplicationStatus>;

export const RIDER_APPLICATION_TRANSITIONS: Readonly<
  Record<RiderApplicationStatus, readonly RiderApplicationStatus[]>
> = {
  PENDING: ['APPROVED', 'DECLINED'],
  APPROVED: [],
  DECLINED: [],
};

/** Account state of an approved rider: ACTIVE ↔ BANNED (§5.6). */
export const AccountStatus = z.enum(['ACTIVE', 'BANNED']);
export type AccountStatus = z.infer<typeof AccountStatus>;

export const ACCOUNT_TRANSITIONS: Readonly<Record<AccountStatus, readonly AccountStatus[]>> = {
  ACTIVE: ['BANNED'],
  BANNED: ['ACTIVE'],
};

export const canTransitionRiderApplication = (
  from: RiderApplicationStatus,
  to: RiderApplicationStatus,
): boolean => RIDER_APPLICATION_TRANSITIONS[from].includes(to);

export const canTransitionAccount = (from: AccountStatus, to: AccountStatus): boolean =>
  ACCOUNT_TRANSITIONS[from].includes(to);
