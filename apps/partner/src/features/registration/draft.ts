import type { PayoutKind, Zone } from '@dhulai/contracts';
import { useSyncExternalStore } from 'react';

export interface Photo {
  uri: string;
  uploadId: string;
}

/** What the rider has filled in so far; kept while they verify their phone. */
export interface RegistrationDraft {
  step: number;
  name: string;
  phone: string;
  zone: Zone;
  phoneVerified: boolean;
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
  zone: 'Gulberg',
  phoneVerified: false,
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

/** Called by the verify screen once the server has checked the code. */
export const markPhoneVerified = () => updateDraft({ phoneVerified: true, step: 1 });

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
