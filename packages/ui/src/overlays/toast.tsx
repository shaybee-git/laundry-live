import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { successHaptic } from '../motion/haptics';
import { TIMING } from '../motion/timing';
import { useTheme } from '../theme/theme-context';

interface ToastApi {
  /** Show a short confirmation at the top of the screen. */
  show: (message: string) => void;
}

const ToastContext = createContext<ToastApi>({ show: () => undefined });

/** How long a toast stays before it leaves (prototype: 2200 ms). */
const VISIBLE_MS = 2200;

/** Hosts the single toast slot; wrap the app once, below the theme and glass providers. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const nextId = useRef(0);
  const show = useCallback((message: string) => {
    nextId.current += 1;
    setToast({ id: nextId.current, message });
    successHaptic();
    AccessibilityInfo.announceForAccessibility(message);
  }, []);
  const api = useMemo(() => ({ show }), [show]);
  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast ? (
        <ToastView key={toast.id} message={toast.message} onDone={() => setToast(null)} />
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = (): ToastApi => useContext(ToastContext);

function ToastView({ message, onDone }: { message: string; onDone: () => void }) {
  const { c } = useTheme();
  const insets = useSafeAreaInsets();
  const y = useSharedValue(-100);
  const opacity = useSharedValue(0);

  useEffect(() => {
    y.value = withTiming(0, TIMING.lens);
    opacity.value = withTiming(1, TIMING.fade);
    const timer = setTimeout(() => {
      const leave = { duration: 350, reduceMotion: TIMING.fade.reduceMotion };
      opacity.value = withTiming(0, leave);
      y.value = withTiming(-100, leave, (finished) => {
        if (finished) scheduleOnRN(onDone);
      });
    }, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [y, opacity, onDone]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.anchor, { top: Math.max(60, insets.top + 8) }, style]}
      accessibilityLiveRegion="polite"
    >
      <GlassView
        level="bar"
        fill={c['toast-fill']}
        style={[styles.toast, { boxShadow: c['toast-shadow'] }]}
      >
        <View style={styles.tile}>
          <Icon name="check" size="s" color="#0F1A3D" />
        </View>
        <Text variant="body" weight={600} tone="#FFFFFF" style={styles.text} numberOfLines={2}>
          {message}
        </Text>
      </GlassView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  anchor: { position: 'absolute', left: 20, right: 20 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  tile: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: '#9DB8FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, fontSize: 14 },
});
