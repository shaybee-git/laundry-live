import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS, storage } from '@/lib/storage';

/**
 * Which admin is signed in on this device. Phase 4 keeps the admin ID (the
 * mock API needs no token); Phase 6 adds short sessions, tokens in secure
 * storage and re-authentication for sensitive actions behind this API.
 */
export interface SessionState {
  signedIn: boolean;
  adminId: string | null;
  email: string | null;
}

const listeners = new Set<() => void>();
let snapshot: SessionState | undefined;

function read(): SessionState {
  const s = storage();
  const adminId = s.getString(STORAGE_KEYS.adminId) ?? null;
  return { signedIn: adminId !== null, adminId, email: s.getString(STORAGE_KEYS.email) ?? null };
}

export function getSession(): SessionState {
  snapshot ??= read();
  return snapshot;
}

function emit(next: SessionState): void {
  snapshot = next;
  for (const listener of listeners) listener();
}

export function startSession(adminId: string, email: string): void {
  const s = storage();
  s.set(STORAGE_KEYS.adminId, adminId);
  s.set(STORAGE_KEYS.email, email);
  emit({ signedIn: true, adminId, email });
}

export function endSession(): void {
  const s = storage();
  s.remove(STORAGE_KEYS.adminId);
  s.remove(STORAGE_KEYS.email);
  emit({ signedIn: false, adminId: null, email: null });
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
