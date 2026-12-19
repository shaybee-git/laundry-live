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

// Tests run as a development build, like `expo start` (see src/lib/env.ts).
jest.mock('expo-constants', () => ({ __esModule: true, default: { expoConfig: { extra: {} } } }));

jest.mock('expo-localization', () => ({
  getLocales: () => [{ languageTag: 'en-PK', languageCode: 'en' }],
}));

// MMKV loads the Nitro native module on import; an in-memory store stands in.
jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const store = new Map<string, string>();
    return {
      getString: (key: string) => store.get(key),
      getBoolean: (key: string) => (store.has(key) ? store.get(key) === 'true' : undefined),
      set: (key: string, value: string | boolean) => store.set(key, String(value)),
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

// Screens navigate through expo-router; tests check where they go.
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: jest.fn(() => true),
    canDismiss: jest.fn(() => false),
    dismissAll: jest.fn(),
    dismissTo: jest.fn(),
  },
  useLocalSearchParams: jest.fn(() => ({})),
  Redirect: () => null,
}));

// The offline banner and React Query read connectivity from expo-network.
jest.mock('expo-network', () => ({
  useNetworkState: () => ({ isConnected: true, isInternetReachable: true }),
  addNetworkStateListener: () => ({ remove: () => undefined }),
}));

// Skia draws charts and route lines on a GPU canvas; tests skip the drawing.
jest.mock('@shopify/react-native-skia', () => {
  const pathBuilder = {
    moveTo: () => pathBuilder,
    lineTo: () => pathBuilder,
    cubicTo: () => pathBuilder,
    close: () => pathBuilder,
    detach: () => ({}),
  };
  const Nothing = () => null;
  return {
    Canvas: Nothing,
    Path: Nothing,
    Group: Nothing,
    RoundedRect: Nothing,
    LinearGradient: Nothing,
    vec: (x: number, y: number) => ({ x, y }),
    Skia: { PathBuilder: { Make: () => pathBuilder }, Path: { Make: () => ({}) } },
  };
});

// Gesture Handler hands its gestures to the Worklets UI runtime on start-up;
// Jest has no UI runtime (Reanimated's resolver loads Worklets' web build).
jest.mock('react-native-worklets', () => ({
  ...jest.requireActual<object>('react-native-worklets'),
  getUIRuntimeHolder: () => ({}),
}));

// Camera, photo library and location are native; capture tests use the picker path.
jest.mock('expo-camera', () => ({
  CameraView: () => null,
  useCameraPermissions: () => [{ granted: false, canAskAgain: true }, jest.fn()],
}));
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(() =>
    Promise.resolve({
      canceled: false,
      assets: [{ uri: 'file:///photo.jpg', fileSize: 120_000, mimeType: 'image/jpeg' }],
    }),
  ),
}));
jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(() => Promise.resolve({ granted: false })),
}));

// expo-image draws through its native view; tests render a plain image.
jest.mock('expo-image', () => {
  const { Image } = jest.requireActual<typeof ReactNative>('react-native');
  return { Image };
});
