import 'react-native-gesture-handler/jestSetup';
import type * as ReactNative from 'react-native';
import type * as ReanimatedModule from 'react-native-reanimated';

// Reanimated's bundled mock: same API, values applied at once, no native module.
// jest-expo defines `window` without a DOM, which would send Reanimated down its
// web path (matchMedia, document), so it loads with `window` hidden.
jest.mock('react-native-reanimated', () => {
  const testWindow = globalThis.window;
  Reflect.deleteProperty(globalThis, 'window');
  try {
    return jest.requireActual<typeof ReanimatedModule>('react-native-reanimated/mock');
  } finally {
    globalThis.window = testWindow;
  }
});

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(() => Promise.resolve()),
  selectionAsync: jest.fn(() => Promise.resolve()),
  notificationAsync: jest.fn(() => Promise.resolve()),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium', Heavy: 'heavy' },
  NotificationFeedbackType: { Success: 'success', Warning: 'warning', Error: 'error' },
}));

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageTag: 'en-PK', languageCode: 'en' }],
}));

// MMKV loads the Nitro native module on import; an in-memory store stands in.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const store = new Map<string, string>();
    return {
      getString: (key: string) => store.get(key),
      set: (key: string, value: string) => store.set(key, value),
      remove: (key: string) => store.delete(key),
    };
  },
}));

// expo-blur looks up its native view on import; tests render the plain fill.
jest.mock('expo-blur', () => {
  const { View } = jest.requireActual<typeof ReactNative>('react-native');
  return { BlurView: View, BlurTargetView: View };
});

// expo-status-bar pulls in expo-constants, which warns without its native module.
jest.mock('expo-status-bar', () => ({ StatusBar: () => null }));
