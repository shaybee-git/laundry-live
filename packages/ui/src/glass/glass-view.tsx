import { BlurView } from 'expo-blur';
import { type ReactNode } from 'react';
import {
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../theme/theme-context';
import { platformSupportsBlur, useGlass } from './glass-context';
import { GLASS_LEVELS, type GlassLevel } from './glass-levels';

export interface GlassViewProps extends Omit<ViewProps, 'style'> {
  /** Which glass recipe to use (blur strength, Android behaviour). */
  level?: GlassLevel;
  /** Translucent fill on top of the blur. Defaults to the theme's card colour. */
  fill?: string;
  /** Fill used when blur is off (Android fallback, reduced quality). */
  fallbackFill?: string;
  /**
   * The surface moves with scrolling content (kit and docs samples). Android
   * then uses the fill: re-blurring a moving surface every frame drops frames
   * on mid-range phones. Fixed chrome (bars, sheets, docks) keeps its blur.
   */
  scrolls?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * A frosted surface: platform blur of what is behind it, a translucent fill
 * and whatever rim/shadow the caller passes in `style` (`boxShadow`). Falls
 * back to a fill alone where blur is unavailable or too slow.
 */
export function GlassView({
  level = 'card',
  fill,
  fallbackFill,
  scrolls = false,
  style,
  children,
  ...rest
}: GlassViewProps) {
  const { scheme, colors } = useTheme();
  const { quality, targetRef } = useGlass();
  const recipe = GLASS_LEVELS[level];
  const blur =
    quality !== 'reduced' &&
    platformSupportsBlur() &&
    (Platform.OS === 'ios' || quality === 'full' || (recipe.androidBlur && !scrolls));

  const flat = StyleSheet.flatten(style);
  const radius: Pick<ViewStyle, 'borderRadius'> = { borderRadius: flat?.borderRadius ?? 0 };
  const surfaceFill = fill ?? colors.card;

  return (
    <View style={style} {...rest}>
      {blur ? (
        <BlurView
          pointerEvents="none"
          intensity={recipe.intensity}
          tint={scheme === 'dark' ? 'dark' : 'light'}
          blurMethod="dimezisBlurViewSdk31Plus"
          blurTarget={targetRef}
          style={[StyleSheet.absoluteFill, radius, styles.clip]}
        />
      ) : null}
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          radius,
          { backgroundColor: blur ? surfaceFill : (fallbackFill ?? surfaceFill) },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
