import type { PayoutKind, Zone } from '@dhulai/contracts';
import { useSyncExternalStore } from 'react';

export interface Photo {
  uri: string;
  uploadId: string;
}

/** What the rider has filled in so far; kept in memory while they verify their email. */
export interface RegistrationDraft {
  step: number;
  name: string;
  phone: string;
  email: string;
  /** Held only until the account is created, then cleared; never stored on the device. */
  password: string;
  zone: Zone;
  accountCreated: boolean;
  selfie: Photo | null;
  cnic: string;
  cnicFront: Photo | null;
  cnicBack: Photo | null;
  bike: string;
  licence: Photo | null;
  payoutKind: PayoutKind;
  account: string;
  agree: boolean;
}

const EMPTY: RegistrationDraft = {
  step: 0,
  name: '',
  phone: '',
  email: '',
  password: '',
  zone: 'Gulberg',
  accountCreated: false,
  selfie: null,
  cnic: '',
  cnicFront: null,
  cnicBack: null,
  bike: '',
  licence: null,
  payoutKind: 'jazzcash',
  account: '',
  agree: false,
};

let draft: RegistrationDraft = EMPTY;
const listeners = new Set<() => void>();

export function updateDraft(next: Partial<RegistrationDraft>): void {
  draft = { ...draft, ...next };
  for (const listener of listeners) listener();
}

export const resetDraft = () => updateDraft(EMPTY);

/** Called by the verify screen once the server has checked the emailed code. */
export const markAccountCreated = () =>
  updateDraft({ accountCreated: true, password: '', step: 1 });

export function useDraft(): RegistrationDraft {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => draft,
    () => draft,
  );
}
