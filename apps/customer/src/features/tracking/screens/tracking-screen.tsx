import { ApiError, useTracking } from '@dhulai/api-client';
import {
  Avatar,
  Card,
  GlassView,
  Icon,
  IconButton,
  MapDrawing,
  MapPin,
  PushBanner,
  RiderMarker,
  RouteLine,
  StatusPill,
  Text,
  successHaptic,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { goBack } from '@/components/screen';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { ROUTES } from '@/constants/routes';
import { along, type Pt } from '../components/route-progress';

/** The mock route is in prototype map points: a 900 × 1300 drawing. */
const MAP_W = 900;
const MAP_H = 1300;
const SHEET = 330;
const RIDER_HALF = 42;
const STAR = '#C08A2B';

function Stages({ progress }: { progress: number }) {
  const t = useTranslations();
  const { colors } = useTheme();
  // Picked up, washed and packed are done once the order is out for delivery.
  const fills = [1, 1, 1, progress >= 1 ? 1 : progress, progress >= 1 ? 1 : 0];
  const labels = [
    t('tracking.pickedUp'),
    t('tracking.washed'),
    t('tracking.packed'),
    t('tracking.onTheWay'),
    t('tracking.delivered'),
  ];
  const current = progress >= 1 ? 4 : 3;
  return (
    <View style={styles.stages}>
      <View style={styles.bars}>
        {fills.map((v, i) => (
          <View key={labels[i]} style={[styles.bar, { backgroundColor: colors.soft }]}>
            <View
              style={[styles.fill, { width: `${v * 100}%`, backgroundColor: colors.primary }]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {labels.map((label, i) => (
          <Text
            key={label}
            variant="caption"
            weight={i === current ? 700 : 400}
            tone={i === current ? undefined : 'muted'}
            style={styles.stageLabel}
          >
            {label}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** Live tracking (prototype `track`): the rider glides along the route, the ETA counts down. */
export function TrackingScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors, c } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const tracking = useTracking(id);
  const [banner, setBanner] = useState(false);
  const announced = useRef(false);

  const data = tracking.data;
  const route: Pt[] = (data?.route ?? []).map(([x, y]) => [x * MAP_W, y * MAP_H] as const);
  const progress = data?.progress ?? 0;
  const arrived = progress >= 1;
  const { at, travelled } =
    route.length > 1 ? along(route, progress) : { at: [0, 0] as Pt, travelled: [] };

  const [atX, atY] = at;
  const rx = useSharedValue(atX);
  const ry = useSharedValue(atY);
  useEffect(() => {
    const ease = { duration: reduceMotion ? 0 : 2000, easing: Easing.linear };
    rx.set(withTiming(atX, ease));
    ry.set(withTiming(atY, ease));
  }, [atX, atY, reduceMotion, rx, ry]);
  const riderStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: rx.get() - RIDER_HALF }, { translateY: ry.get() - RIDER_HALF }],
  }));

  useEffect(() => {
    if (!arrived || announced.current) return;
    announced.current = true;
    successHaptic();
    setBanner(true);
    const timer = setTimeout(() => setBanner(false), 5000);
    return () => clearTimeout(timer);
  }, [arrived]);

  const home = route[route.length - 1];
  const name = data?.rider.name.split(' ')[0] ?? '';

  // Not on the way yet (a new order): its detail page shows where it is.
  if (tracking.error instanceof ApiError && tracking.error.code === 'CONFLICT') {
    return <Redirect href={ROUTES.order(id)} />;
  }

  return (
    <View style={styles.root}>
      <View
        style={[styles.map, { bottom: SHEET }]}
        accessible
        accessibilityLabel={t('tracking.route')}
      >
        <MapDrawing />
        {route.length > 1 ? (
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <RouteLine points={route} width={MAP_W} height={MAP_H} strokeWidth={7} />
            {travelled.length > 1 ? (
              <View style={StyleSheet.absoluteFill}>
                <RouteLine
                  points={travelled}
                  width={MAP_W}
                  height={MAP_H}
                  strokeWidth={7}
                  color="#9DB8FF"
                />
              </View>
            ) : null}
            {home ? (
              <View style={[styles.at, { left: home[0], top: home[1] }]}>
                <MapPin icon="home" fill="#9DB8FF" ink="#172554" />
              </View>
            ) : null}
            <Animated.View style={[styles.at, styles.origin, riderStyle]}>
              <RiderMarker />
            </Animated.View>
          </View>
        ) : null}
      </View>

      <View style={[styles.top, { top: insets.top + 8 }]}>
        <IconButton icon="back" accessibilityLabel={t('common.back')} onPress={goBack} />
        <View style={styles.flex} />
        {data ? (
          <GlassView level="control" fill={c['control-fill']} style={styles.number}>
            <Text variant="caption" weight={600}>
              {data.number}
            </Text>
          </GlassView>
        ) : null}
        <View style={styles.flex} />
        <IconButton
          icon="help"
          accessibilityLabel={t('tracking.help')}
          onPress={() => router.push(ROUTES.help)}
        />
      </View>

      <GlassView
        level="sheet"
        fill={colors.sheet}
        style={[
          styles.sheet,
          { height: SHEET + 20, paddingBottom: Math.max(24, insets.bottom + 8) },
        ]}
      >
        <View style={[styles.grab, { backgroundColor: colors.rim }]} />
        {tracking.isError && !data ? (
          <ErrorBlock onRetry={() => void tracking.refetch()} />
        ) : !data ? (
          <LoadingBlocks rows={2} />
        ) : (
          <>
            <View style={styles.head} accessibilityLiveRegion="polite">
              <View style={styles.flex}>
                <Text variant="caption" weight={600} tone={colors.primary}>
                  {arrived ? t('tracking.arrived') : t('tracking.outForDelivery')}
                </Text>
                <Text variant="title" style={styles.eta}>
                  {arrived
                    ? t('tracking.atDoor', { name })
                    : t('tracking.arrivingIn', { minutes: Math.max(1, data.etaMinutes) })}
                </Text>
              </View>
              <StatusPill label={t('status.live')} tone="live" />
            </View>
            <Stages progress={progress} />
            <Card style={styles.rider}>
              <Avatar name={data.rider.name} size={44} />
              <View style={styles.flex}>
                <Text weight={700}>{data.rider.name}</Text>
                <View style={styles.ratingRow}>
                  <Icon name="star" size="s" color={STAR} filled />
                  <Text variant="caption" tone="muted">
                    {t('tracking.rating', {
                      rating: data.rider.rating.toFixed(1),
                      vehicle: data.rider.vehicle,
                    })}
                  </Text>
                </View>
              </View>
              <IconButton
                icon="chat"
                accessibilityLabel={t('tracking.message')}
                onPress={() => router.push(ROUTES.chat(id))}
              />
              <IconButton
                icon="phone"
                color="#FFFFFF"
                flat
                accessibilityLabel={t('tracking.call')}
                onPress={() => toast.show(t('tracking.callMasked'))}
                style={styles.call}
              />
            </Card>
            {data.deliveryCode ? (
              <View style={[styles.code, { borderColor: colors.rim }]}>
                <Icon name="shield" color={colors.primary} />
                <Text variant="caption" style={styles.flex}>
                  {t('tracking.code')}
                </Text>
                <Text weight={700} style={styles.codeText} tabular>
                  {data.deliveryCode}
                </Text>
              </View>
            ) : null}
          </>
        )}
      </GlassView>

      <PushBanner
        visible={banner}
        title={t('tracking.arrivedPush', { name })}
        body={t('tracking.arrivedPushBody', { code: data?.deliveryCode ?? '' })}
        onPress={() => setBanner(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  flex: { flex: 1 },
  map: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    overflow: 'hidden',
    backgroundColor: '#E8EEF8',
  },
  at: { position: 'absolute' },
  origin: { left: 0, top: 0 },
  top: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center' },
  number: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingTop: 12,
    paddingHorizontal: 20,
    gap: 14,
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  head: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  eta: { fontSize: 30, lineHeight: 34 },
  stages: { gap: 8 },
  bars: { flexDirection: 'row', gap: 4 },
  bar: { flex: 1, height: 6, borderRadius: 9, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 9 },
  labels: { flexDirection: 'row', justifyContent: 'space-between' },
  stageLabel: { fontSize: 11 },
  rider: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  call: { backgroundColor: '#315CF5', borderRadius: 22 },
  code: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 20,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  codeText: { fontSize: 22, letterSpacing: 4 },
});
