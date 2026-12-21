import { type IconName, MIN_TOUCH_TARGET } from '@dhulai/tokens';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { GlassView } from '../glass/glass-view';
import { Icon } from '../icons/icon';
import { PressableScale } from '../motion/pressable-scale';
import { useTheme } from '../theme/theme-context';
import { Text } from './text';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

export interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  /** 40 pt tall instead of 56. */
  small?: boolean;
  /** Shows a spinner and blocks presses; the width stays the same. */
  loading?: boolean;
  disabled?: boolean;
  /** Icon before the title. */
  icon?: IconName;
  /** Icon after the title (e.g. `chev` for "Book a pickup ›"). */
  trailingIcon?: IconName;
  fullWidth?: boolean;
  /** Read by screen readers when the title alone is not enough. */
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/** The moving highlight across primary buttons (prototype `sheen`, 3.6 s loop). */
function Sheen({ width }: { width: number }) {
  const reduceMotion = useReducedMotion();
  const x = useSharedValue(-1.2);
  useEffect(() => {
    if (reduceMotion || width === 0) return;
    // 40 % of each 3.6 s cycle is the sweep; the rest is a pause.
    x.value = withDelay(
      1200,
      withRepeat(
        withTiming(1.2, { duration: 3600 * 0.4, easing: Easing.inOut(Easing.ease) }),
        -1,
        false,
      ),
    );
    return () => cancelAnimation(x);
  }, [reduceMotion, width, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * width }] }));
  if (reduceMotion) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundImage:
            'linear-gradient(110deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.22) 50%, rgba(255,255,255,0) 70%)',
        },
        style,
      ]}
    />
  );
}

/** Primary, secondary and ghost buttons (prototype `.btn`). */
export function Button({
  title,
  onPress,
  variant = 'primary',
  small = false,
  loading = false,
  disabled = false,
  icon,
  trailingIcon,
  fullWidth = false,
  accessibilityHint,
  style,
  testID,
}: ButtonProps) {
  const { colors, c, scheme } = useTheme();
  const [width, setWidth] = useState(0);
  const inactive = disabled || loading;

  const ink =
    variant === 'primary'
      ? colors['on-primary']
      : variant === 'ghost'
        ? scheme === 'dark'
          ? '#C7D6FF'
          : colors.primary
        : colors.ink;

  const shape: ViewStyle =
    variant === 'ghost' ? styles.ghost : small ? styles.small : styles.regular;

  const surface: ViewStyle =
    variant === 'primary'
      ? { backgroundImage: c['primary-gradient'], boxShadow: c['primary-shadow'] }
      : variant === 'secondary'
        ? { boxShadow: c['control-shadow'] }
        : {};

  const content = (
    <View style={styles.content}>
      {loading ? (
        <ActivityIndicator color={ink} />
      ) : (
        <>
          {icon ? <Icon name={icon} size="s" color={ink} /> : null}
          <Text variant="label" tone={ink} style={small ? styles.smallLabel : styles.label}>
            {title}
          </Text>
          {trailingIcon ? <Icon name={trailingIcon} size="s" color={ink} /> : null}
        </>
      )}
    </View>
  );

  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy: loading }}
      onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
      style={[
        fullWidth ? styles.full : styles.hug,
        inactive && !loading ? styles.disabled : null,
        style,
      ]}
    >
      {variant === 'secondary' ? (
        <GlassView level="control" fill={c['control-fill']} style={[shape, surface]}>
          {content}
        </GlassView>
      ) : (
        <View style={[shape, surface, styles.clip]}>
          {variant === 'primary' && !inactive ? <Sheen width={width} /> : null}
          {content}
        </View>
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  regular: { height: 56, borderRadius: 20, paddingHorizontal: 22, justifyContent: 'center' },
  small: {
    height: 40,
    minHeight: 40,
    borderRadius: 14,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  ghost: { height: MIN_TOUCH_TARGET, paddingHorizontal: 10, justifyContent: 'center' },
  content: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  label: { fontSize: 16, lineHeight: 20 },
  smallLabel: { fontSize: 14, lineHeight: 18 },
  clip: { overflow: 'hidden' },
  full: { alignSelf: 'stretch' },
  hug: { alignSelf: 'flex-start' },
  disabled: { opacity: 0.5 },
});
