import { type ReactNode } from 'react';
import { type FlatListProps, type ScrollViewProps, StyleSheet, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Text } from '../components/text';
import { GlassView } from '../glass/glass-view';
import { useTheme } from '../theme/theme-context';

export interface LargeTitleScrollProps extends Omit<ScrollViewProps, 'onScroll' | 'children'> {
  title: string;
  /** Small title in the bar when it differs from the large one ("Basket" / "Your basket"). */
  barTitle?: string;
  /** Content above the large title (a logo, a greeting), padded like the title. */
  above?: ReactNode;
  /** Left of the title in the bar, usually a back IconButton. */
  leading?: ReactNode;
  /** Right of the title in the bar, usually icon buttons. */
  trailing?: ReactNode;
  children?: ReactNode;
}

/** Scroll distance over which the large title hands over to the bar title. */
const COLLAPSE = 48;

/** Scroll position, the header's top padding and the animated title styles. */
function useLargeTitle() {
  const insets = useSafeAreaInsets();
  const top = Math.max(56, insets.top + 12);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    y.value = event.contentOffset.y;
  });
  const barStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [COLLAPSE * 0.5, COLLAPSE], [0, 1], Extrapolation.CLAMP),
  }));
  const smallTitle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [COLLAPSE * 0.6, COLLAPSE], [0, 1], Extrapolation.CLAMP),
  }));
  const largeTitle = useAnimatedStyle(() => ({
    opacity: interpolate(y.value, [0, COLLAPSE], [1, 0], Extrapolation.CLAMP),
    transform: [
      { scale: interpolate(y.value, [-80, 0, COLLAPSE], [1.08, 1, 0.92], Extrapolation.CLAMP) },
    ],
  }));
  return { top, onScroll, barStyle, smallTitle, largeTitle };
}

type TitleState = ReturnType<typeof useLargeTitle>;

function LargeTitle({ title, state }: { title: string; state: TitleState }) {
  return (
    <Animated.View style={[styles.large, state.largeTitle]}>
      <Text variant="title" accessibilityRole="header">
        {title}
      </Text>
    </Animated.View>
  );
}

function TitleBar({
  title,
  leading,
  trailing,
  state,
}: {
  title: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  state: TitleState;
}) {
  const { c } = useTheme();
  return (
    <View
      style={[styles.header, { paddingTop: state.top, minHeight: state.top + 52 }]}
      pointerEvents="box-none"
    >
      <Animated.View style={[StyleSheet.absoluteFill, state.barStyle]} pointerEvents="none">
        <GlassView
          level="bar"
          fill={c['header-fill']}
          style={[StyleSheet.absoluteFill, { boxShadow: c['header-shadow'] }]}
        />
      </Animated.View>
      <View style={styles.side}>{leading}</View>
      <Animated.View
        style={[styles.center, state.smallTitle]}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        <Text variant="label" weight={600} align="center" numberOfLines={1}>
          {title}
        </Text>
      </Animated.View>
      <View style={[styles.side, styles.trailing]}>{trailing}</View>
    </View>
  );
}

/**
 * Screen scroll view with an iOS-style large title that shrinks away while a
 * glass header bar with the small title fades in (prototype `.hdr`).
 */
export function LargeTitleScroll({
  title,
  barTitle,
  above,
  leading,
  trailing,
  children,
  contentContainerStyle,
  ...rest
}: LargeTitleScrollProps) {
  const state = useLargeTitle();
  return (
    <View style={styles.root}>
      <Animated.ScrollView
        {...rest}
        onScroll={state.onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[{ paddingTop: state.top + 44 }, contentContainerStyle]}
      >
        {above ? <View style={styles.above}>{above}</View> : null}
        <LargeTitle title={title} state={state} />
        {children}
      </Animated.ScrollView>
      <TitleBar title={barTitle ?? title} leading={leading} trailing={trailing} state={state} />
    </View>
  );
}

export interface LargeTitleListProps<T> extends Omit<
  FlatListProps<T>,
  'onScroll' | 'ListHeaderComponent' | 'CellRendererComponent'
> {
  title: string;
  /** Small title in the bar when it differs from the large one. */
  barTitle?: string;
  /** Left of the title in the bar, usually a back IconButton. */
  leading?: ReactNode;
  /** Right of the title in the bar, usually icon buttons. */
  trailing?: ReactNode;
  /** Content between the large title and the first item. */
  header?: ReactNode;
}

/**
 * `LargeTitleScroll` for long screens: the same title and glass bar over a
 * virtualised list, so rows far off screen are unmounted (and stop animating).
 */
export function LargeTitleList<T>({
  title,
  barTitle,
  leading,
  trailing,
  header,
  contentContainerStyle,
  ...rest
}: LargeTitleListProps<T>) {
  const state = useLargeTitle();
  return (
    <View style={styles.root}>
      <Animated.FlatList
        {...rest}
        onScroll={state.onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={[{ paddingTop: state.top + 44 }, contentContainerStyle]}
        ListHeaderComponent={
          <>
            <LargeTitle title={title} state={state} />
            {header}
          </>
        }
      />
      <TitleBar title={barTitle ?? title} leading={leading} trailing={trailing} state={state} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  side: { minWidth: 44, flexDirection: 'row', gap: 8 },
  trailing: { justifyContent: 'flex-end' },
  center: { flex: 1, paddingHorizontal: 8 },
  large: { paddingHorizontal: 20, paddingBottom: 12, transformOrigin: 'left' },
  above: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 4 },
});
