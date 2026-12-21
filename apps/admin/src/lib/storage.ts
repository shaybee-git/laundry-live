import { type MMKV, createMMKV } from 'react-native-mmkv';

/**
 * Non-sensitive app state that survives restarts (which admin is signed in on
 * this device). Tokens never go here: from Phase 6 they live in expo-secure-store.
 */
export const STORAGE_KEYS = {
  adminId: 'session.admin-id',
  email: 'session.email',
} as const;

let store: MMKV | undefined;

export function storage(): MMKV {
  store ??= createMMKV({ id: 'dhulai.admin' });
  return store;
}
