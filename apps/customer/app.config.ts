import type { ConfigContext, ExpoConfig } from 'expo/config';
import { z } from 'zod';

/**
 * Build-time config. APP_ENV selects the variant so development, staging and
 * production builds can be installed side by side. Values are validated here
 * so a bad build fails early instead of at runtime.
 */
const BuildEnv = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  EAS_PROJECT_ID: z.string().uuid().optional(),
});
const env = BuildEnv.parse(process.env);

const VARIANTS = {
  development: { idSuffix: '.dev', nameSuffix: ' (Dev)' },
  staging: { idSuffix: '.staging', nameSuffix: ' (Staging)' },
  production: { idSuffix: '', nameSuffix: '' },
} as const;
const variant = VARIANTS[env.APP_ENV];

// Bundle ID agreed in Phase 1 (provisional, see docs/DECISIONS.md).
const APP_ID = `pk.dhulai.app${variant.idSuffix}`;
const FIELD_LIGHT = '#EAF1FF';
const FIELD_DARK = '#0B1533';
const ICON_BACKGROUND = '#2448D8';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: `Dhulai${variant.nameSuffix}`,
  slug: 'dhulai-customer',
  scheme: 'dhulai',
  version: '0.1.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  icon: './assets/images/icon.png',
  ios: {
    bundleIdentifier: APP_ID,
    supportsTablet: false,
    icon: {
      light: './assets/images/icon.png',
      dark: './assets/images/icon-dark.png',
      tinted: './assets/images/icon-tinted.png',
    },
  },
  android: {
    package: APP_ID,
    adaptiveIcon: {
      foregroundImage: './assets/images/adaptive-foreground.png',
      backgroundImage: './assets/images/adaptive-background.png',
      monochromeImage: './assets/images/adaptive-monochrome.png',
      backgroundColor: ICON_BACKGROUND,
    },
    predictiveBackGestureEnabled: false,
  },
  plugins: [
    'expo-router',
    'expo-font',
    'expo-localization',
    [
      'expo-camera',
      {
        cameraPermission: 'Dhulai uses the camera to quote your laundry from a photo.',
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    [
      'expo-location',
      {
        locationWhenInUsePermission: 'Dhulai uses your location to set your pickup address.',
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission:
          'Dhulai uses your photos to show us a custom piece or a problem with an order.',
        cameraPermission:
          'Dhulai uses the camera to photograph a custom piece or a problem with an order.',
        microphonePermission: false,
      },
    ],
    [
      'expo-splash-screen',
      {
        image: './assets/images/splash-icon.png',
        imageWidth: 160,
        resizeMode: 'contain',
        backgroundColor: FIELD_LIGHT,
        dark: { image: './assets/images/splash-icon-dark.png', backgroundColor: FIELD_DARK },
      },
    ],
  ],
  experiments: { typedRoutes: true },
  extra: {
    appEnv: env.APP_ENV,
    ...(env.EAS_PROJECT_ID ? { eas: { projectId: env.EAS_PROJECT_ID } } : {}),
  },
});
