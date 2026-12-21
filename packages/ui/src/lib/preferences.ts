import { type MMKV, createMMKV } from 'react-native-mmkv';

/** Keys for per-device preferences (non-sensitive; tokens never go here). */
export const PREFERENCE_KEYS = {
  theme: 'ui.theme-preference',
  locale: 'ui.locale',
} as const;
export type PreferenceKey = (typeof PREFERENCE_KEYS)[keyof typeof PREFERENCE_KEYS];

let store: MMKV | undefined;

/** Created on first use so importing the kit never touches native storage. */
function preferences(): MMKV {
  store ??= createMMKV({ id: 'dhulai.preferences' });
  return store;
}

export function readPreference(key: PreferenceKey): string | undefined {
  return preferences().getString(key);
}

export function writePreference(key: PreferenceKey, value: string): void {
  preferences().set(key, value);
}
