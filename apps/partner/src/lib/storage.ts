import { type MMKV, createMMKV } from 'react-native-mmkv';

/**
 * Non-sensitive app state that survives restarts (who is signed in on this
 * device). Tokens never go here: from Phase 6 they live in expo-secure-store.
 */
export const STORAGE_KEYS = {
  partnerId: 'session.partner-id',
  role: 'session.role',
  phone: 'session.phone',
  darkDefaulted: 'app.rider-dark-defaulted',
} as const;

let store: MMKV | undefined;

export function storage(): MMKV {
  store ??= createMMKV({ id: 'dhulai.partner' });
  return store;
}
