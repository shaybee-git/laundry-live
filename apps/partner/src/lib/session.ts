import type { PartnerRole } from '@dhulai/contracts';
import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS, storage } from '@/lib/storage';

/**
 * Who is signed in on this device. Phase 4 keeps the partner ID and role (the
 * mock API needs no token); Phase 6 adds tokens in secure storage behind this API.
 */
export interface SessionState {
  signedIn: boolean;
  partnerId: string | null;
  role: PartnerRole | null;
  phone: string | null;
}

const listeners = new Set<() => void>();
let snapshot: SessionState | undefined;

const isRole = (value: string | undefined): value is PartnerRole =>
  value === 'rider' || value === 'vendor';

function read(): SessionState {
  const s = storage();
  const partnerId = s.getString(STORAGE_KEYS.partnerId) ?? null;
  const role = s.getString(STORAGE_KEYS.role);
  return {
    signedIn: partnerId !== null && isRole(role),
    partnerId,
    role: isRole(role) ? role : null,
    phone: s.getString(STORAGE_KEYS.phone) ?? null,
  };
}

export function getSession(): SessionState {
  snapshot ??= read();
  return snapshot;
}

function emit(next: SessionState): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

export function startSession(partnerId: string, role: PartnerRole, phone: string | null): void {
  const s = storage();
  s.set(STORAGE_KEYS.partnerId, partnerId);
  s.set(STORAGE_KEYS.role, role);
  if (phone) s.set(STORAGE_KEYS.phone, phone);
  else s.remove(STORAGE_KEYS.phone);
  emit({ signedIn: true, partnerId, role, phone });
}

export function endSession(): void {
  const s = storage();
  s.remove(STORAGE_KEYS.partnerId);
  s.remove(STORAGE_KEYS.role);
  s.remove(STORAGE_KEYS.phone);
  emit({ signedIn: false, partnerId: null, role: null, phone: null });
}

export function useSession(): SessionState {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSession,
    getSession,
  );
}
