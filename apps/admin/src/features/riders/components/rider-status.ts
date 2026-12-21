import type { AdminRiderStatus } from '@dhulai/contracts';
import type { StatusTone } from '@dhulai/ui';

/** Pill colour per rider status (prototype `stPill`). */
export const STATUS_TONE: Readonly<Record<AdminRiderStatus, StatusTone>> = {
  pending: 'warning',
  active: 'success',
  banned: 'danger',
  declined: 'danger',
};
