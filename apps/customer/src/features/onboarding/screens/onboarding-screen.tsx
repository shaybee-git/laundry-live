import {
  Button,
  MapDrawing,
  MapPin,
  RiderMarker,
  RouteLine,
  ShirtOrbit,
  Text,
  useTheme,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react';
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { CardPreview } from '@/components/card-preview';
import { ROUTES } from '@/constants/routes';
import { markOnboarded } from '@/lib/session';
import { Dots } from '../components/dots';

const AUTO_ADVANCE_MS = 3800;
const SLIDE_ROUTE = [
  [40, 180],
  [40, 100],
  [150, 100],
  [150, 40],
  [230, 40],
] as const;

function MapArt() {
  return (
    <View style={styles.mapArt}>
      <View style={styles.mapScale}>
        <MapDrawing />
      </View>
      <View style={StyleSheet.absoluteFill}>
        <RouteLine points={SLIDE_ROUTE} width={280} height={220} strokeWidth={6} />
      </View>
      <View style={[styles.at, { left: 150 - 42, top: 80 - 42 }]}>
        <RiderMarker />
      </View>
      <View style={[styles.at, { left: 232, top: 46 }]}>
        <MapPin icon="home" fill="#9DB8FF" ink="#172554" />
      </View>
    </View>
  );
}

/** Three slides with spring dots, then Get started or Look around first (guest mode). */
export function OnboardingScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const [auto, setAuto] = useState(!reduceMotion);

  const slides: { title: string; body: string; art: ReactNode }[] = [
    {
      title: t('onboarding.slide1Title'),
      body: t('onboarding.slide1Body'),
      art: <ShirtOrbit width={300} />,
    },
    { title: t('onboarding.slide2Title'), body: t('onboarding.slide2Body'), art: <MapArt /> },
    {
      title: t('onboarding.slide3Title'),
      body: t('onboarding.slide3Body'),
      art: <CardPreview number="4417 •••• •••• 9010" holder="AYESHA KHAN" expiry="08/29" />,
    },
  ];

  useEffect(() => {
    if (!auto) return;
    const timer = setInterval(() => {
      setIndex((current) => {
        const next = (current + 1) % slides.length;
        scroller.current?.scrollTo({ x: next * width, animated: true });
        return next;
      });
    }, AUTO_ADVANCE_MS);
    return () => clearInterval(timer);
  }, [auto, width, slides.length]);

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  const start = () => {
    markOnboarded();
    router.replace(ROUTES.signIn);
  };
  const lookAround = () => {
    markOnboarded();
    router.replace(ROUTES.home);
  };

  return (
    <View style={styles.root}>
      <View
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundImage: `linear-gradient(180deg, #315CF5 0%, #172554 49%, ${colors.field} 49%)`,
          },
        ]}
      />
      <ScrollView
        ref={scroller}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScroll}
        onTouchStart={() => setAuto(false)}
        style={styles.root}
      >
        {slides.map((slide, i) => (
          <View
            key={slide.title}
            style={[styles.slide, { width, paddingTop: 90 + insets.top - 20 }]}
            accessible
            accessibilityLabel={`${t('onboarding.slide', { index: i + 1, total: slides.length })}. ${slide.title}. ${slide.body}`}
          >
            <View style={styles.art}>{slide.art}</View>
            <View style={styles.copy}>
              <Text variant="title" accessibilityRole="header">
                {slide.title}
              </Text>
              <Text tone="muted" style={styles.body}>
                {slide.body}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: Math.max(34, insets.bottom + 16) }]}>
        <Dots count={slides.length} active={index} />
        <Button
          title={t('onboarding.getStarted')}
          trailingIcon="chev"
          fullWidth
          onPress={start}
          testID="get-started"
        />
        <Button
          title={t('onboarding.lookAround')}
          variant="ghost"
          onPress={lookAround}
          style={styles.center}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  slide: { paddingHorizontal: 28, gap: 36 },
  art: { height: 300, alignItems: 'center', justifyContent: 'center' },
  copy: { gap: 8 },
  body: { fontSize: 16, lineHeight: 23 },
  footer: { paddingTop: 16, paddingHorizontal: 20, gap: 18 },
  center: { alignSelf: 'center' },
  mapArt: {
    width: 280,
    height: 220,
    borderRadius: 32,
    overflow: 'hidden',
    boxShadow: '0 30px 60px rgba(0,0,0,0.3)',
  },
  mapScale: { width: 500, height: 400, transform: [{ scale: 0.8 }], transformOrigin: '0 0' },
  at: { position: 'absolute' },
});
