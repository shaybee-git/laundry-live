import {
  type ComponentRef,
  type ReactNode,
  type RefObject,
  createContext,
  use,
  useMemo,
  useRef,
} from 'react';
import { Platform, type View } from 'react-native';

/**
 * - `auto`: real blur on iOS; on Android 12+ only large surfaces (sheets, bars)
 *   blur and cards use a translucent fill, because many blurred cards in a
 *   scrolling list drop frames on mid-range phones.
 * - `full`: blur everything that supports it.
 * - `reduced`: no blur anywhere, translucent fills only.
 */
export type GlassQuality = 'auto' | 'full' | 'reduced';

interface GlassContextValue {
  readonly quality: GlassQuality;
  /** The backdrop that Android blur views sample (expo-blur `blurTarget`). */
  readonly targetRef: RefObject<ComponentRef<typeof View> | null>;
}

const GlassContext = createContext<GlassContextValue | null>(null);

/** Android blur in expo-blur needs RenderEffect, available from API 31. */
export const ANDROID_BLUR_MIN_API = 31;

export const platformSupportsBlur = (): boolean =>
  Platform.OS === 'ios' ||
  (Platform.OS === 'android' && Number(Platform.Version) >= ANDROID_BLUR_MIN_API);

export function GlassProvider({
  children,
  quality = 'auto',
}: {
  children: ReactNode;
  quality?: GlassQuality;
}) {
  const targetRef = useRef<ComponentRef<typeof View>>(null);
  const value = useMemo(() => ({ quality, targetRef }), [quality]);
  return <GlassContext value={value}>{children}</GlassContext>;
}

export function useGlass(): GlassContextValue {
  const context = use(GlassContext);
  if (!context) throw new Error('useGlass must be used inside <GlassProvider>');
  return context;
}
