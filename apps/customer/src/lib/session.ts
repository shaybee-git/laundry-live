import { useSyncExternalStore } from 'react';
import { STORAGE_KEYS, storage } from '@/lib/storage';

/**
 * Who is using the app. Phase 3 keeps only a signed-in flag (the mock API
 * needs no token); Phase 6 adds tokens in secure storage behind this API.
 */
export interface SessionState {
  signedIn: boolean;
  /** E.164 phone of the signed-in user when they gave it on this device. */
  phone: string | null;
  onboarded: boolean;
}

const listeners = new Set<() => void>();
let snapshot: SessionState | undefined;

function read(): SessionState {
  const s = storage();
  return {
    signedIn: s.getBoolean(STORAGE_KEYS.signedIn) ?? false,
    phone: s.getString(STORAGE_KEYS.phone) ?? null,
    onboarded: s.getBoolean(STORAGE_KEYS.onboarded) ?? false,
  };
}

export function getSession(): SessionState {
  snapshot ??= read();
  return snapshot;
}

export function subscribeSession(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function update(next: Partial<SessionState>): void {
  const s = storage();
  if (next.signedIn !== undefined) s.set(STORAGE_KEYS.signedIn, next.signedIn);
  if (next.onboarded !== undefined) s.set(STORAGE_KEYS.onboarded, next.onboarded);
  if (next.phone !== undefined) {
    if (next.phone === null) s.remove(STORAGE_KEYS.phone);
    else s.set(STORAGE_KEYS.phone, next.phone);
  }
  snapshot = { ...getSession(), ...next };
  for (const listener of listeners) listener();
}

export const markOnboarded = () => update({ onboarded: true });
export const startSession = (phone: string | null = null) =>
  update({ signedIn: true, phone, onboarded: true });
export const endSession = () => update({ signedIn: false, phone: null });

/** The current session; re-renders when the user signs in or out. */
export function useSession(): SessionState {
  return useSyncExternalStore(subscribeSession, getSession, getSession);
}
