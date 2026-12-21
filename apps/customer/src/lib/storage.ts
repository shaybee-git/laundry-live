import { type MMKV, createMMKV } from 'react-native-mmkv';

/**
 * Non-sensitive app state that survives restarts (onboarding seen, signed-in
 * flag). Tokens never go here: from Phase 6 they live in expo-secure-store.
 */
export const STORAGE_KEYS = {
  onboarded: 'app.onboarded',
  signedIn: 'session.signed-in',
  phone: 'session.phone',
} as const;

let store: MMKV | undefined;

export function storage(): MMKV {
  store ??= createMMKV({ id: 'dhulai.customer' });
  return store;
}
