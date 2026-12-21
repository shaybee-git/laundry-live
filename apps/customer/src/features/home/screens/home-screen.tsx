import {
  useAddresses,
  useBasket,
  useMe,
  useNotifications,
  useOrder,
  useOrders,
  useReorder,
} from '@dhulai/api-client';
import {
  Button,
  Card,
  Icon,
  IconButton,
  PressableScale,
  ProgressBar,
  PushBanner,
  ShirtOrbit,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { useSession } from '@/lib/session';

const TAB_BAR_SPACE = 130;
const PUSH_DELAY_MS = 4500;
const PUSH_HIDE_MS = 5200;
/** The "rider is near" preview shows once per app session, like the prototype. */
let pushShown = false;

/** Preview of the push a customer gets when the rider is close (prototype home). */
function RiderNearPush() {
  const t = useTranslations();
  const active = useOrders('active');
  // Only while the rider is still on the way; once there, tracking shows its own banner.
  const order = active.data?.items.find((o) => o.etaMinutes !== null && o.etaMinutes > 0);
  const detail = useOrder(order?.id ?? '');
  const [visible, setVisible] = useState(false);
  const rider = detail.data?.rider?.name;
  const ready = order !== undefined && rider !== undefined;

  useEffect(() => {
    if (!ready || pushShown) return;
    const timer = setTimeout(() => {
      pushShown = true;
      setVisible(true);
    }, PUSH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [ready]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), PUSH_HIDE_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!order || !rider) return null;
  return (
    <PushBanner
      visible={visible}
      title={t('home.pushNear', {
        name: rider.split(' ')[0] ?? rider,
        minutes: order.etaMinutes ?? 0,
      })}
      body={t('home.pushNearBody', { order: order.number })}
      onPress={() => {
        setVisible(false);
        router.push(ROUTES.track(order.id));
      }}
    />
  );
}

function PickupAddress() {
  const t = useTranslations();
  const basket = useBasket();
  const addresses = useAddresses();
  const address =
    addresses.data?.find((a) => a.id === basket.data?.addressId) ?? addresses.data?.[0];
  const label = address ? `${address.label} · ${address.area}` : t('home.chooseAddress');
  return (
    <PressableScale
      onPress={() => router.push(ROUTES.address)}
      accessibilityRole="button"
      accessibilityLabel={`${t('home.pickupFrom')} ${label}`}
      style={styles.pickup}
    >
      <Text variant="caption" tone="muted">
        {t('home.pickupFrom')}
      </Text>
      <View style={styles.pickupRow}>
        <Text variant="label" numberOfLines={1}>
          {label}
        </Text>
        <Icon name="down" size="s" />
      </View>
    </PressableScale>
  );
}

function HeaderActions() {
  const t = useTranslations();
  const notifications = useNotifications();
  return (
    <>
      <IconButton
        icon="scan"
        accessibilityLabel={t('home.snap')}
        onPress={() => router.push(ROUTES.scan)}
      />
      <IconButton
        icon="bell"
        accessibilityLabel={t('notificationsScreen.title')}
        badge={notifications.data?.unread || undefined}
        onPress={() => router.push(ROUTES.notifications)}
      />
    </>
  );
}

function Hero() {
  const t = useTranslations();
  return (
    <View style={styles.hero}>
      <View style={styles.heroGlow} />
      <View style={styles.heroCopy}>
        <Text variant="caption" tone="#C7D6FF">
          {t('home.heroServices')}
        </Text>
        <Text weight={700} tone="#FFFFFF" style={styles.heroTitle}>
          {t('home.heroTitle')}
        </Text>
      </View>
      <PressableScale
        onPress={() => router.push(ROUTES.service('laundry'))}
        accessibilityRole="button"
        accessibilityLabel={t('home.bookPickup')}
        style={styles.heroButton}
      >
        <Text variant="label" tone="#172554" style={styles.heroButtonLabel}>
          {t('home.bookPickup')}
        </Text>
        <Icon name="chev" size="s" color="#172554" />
      </PressableScale>
      <View style={styles.heroArt} pointerEvents="none">
        <ShirtOrbit width={200} />
      </View>
    </View>
  );
}

function LiveOrder() {
  const t = useTranslations();
  const active = useOrders('active');
  const order = active.data?.items.find((o) => o.etaMinutes !== null);
  if (!order || order.etaMinutes === null) return null;
  const title =
    order.etaMinutes === 0
      ? t('tracking.arrived')
      : t('tracking.arrivingIn', { minutes: order.etaMinutes });
  return (
    <PressableCard
      onPress={() => router.push(ROUTES.track(order.id))}
      accessibilityLabel={title}
      style={styles.live}
    >
      <Tile icon="bike" size={46} background="#315CF5" color="#9DB8FF" />
      <View style={styles.liveBody}>
        <View style={styles.row8}>
          <Text variant="label" style={styles.f15}>
            {title}
          </Text>
          <StatusPill label={t('status.live')} tone="live" />
        </View>
        <ProgressBar progress={order.progress} accessibilityLabel={title} />
      </View>
      <Icon name="chev" size="s" />
    </PressableCard>
  );
}

function Services() {
  const t = useTranslations();
  const items = [
    { service: 'laundry', label: t('home.laundry'), icon: 'wash' },
    { service: 'dry_cleaning', label: t('home.dryClean'), icon: 'hanger' },
    { service: 'ironing', label: t('home.ironing'), icon: 'iron' },
    { service: 'laundry', label: t('home.express'), icon: 'bolt' },
  ] as const;
  const { colors } = useTheme();
  return (
    <View style={styles.services}>
      {items.map((item) => (
        <PressableScale
          key={item.label}
          onPress={() => router.push(ROUTES.service(item.service))}
          accessibilityRole="button"
          accessibilityLabel={item.label}
          style={styles.service}
        >
          <Card style={styles.serviceTile}>
            <Icon name={item.icon} size="l" color={colors.primary} />
          </Card>
          <Text variant="caption" weight={600}>
            {item.label}
          </Text>
        </PressableScale>
      ))}
    </View>
  );
}

function ClubBanner() {
  const t = useTranslations();
  return (
    <PressableScale
      onPress={() => router.push(ROUTES.club)}
      accessibilityRole="button"
      accessibilityLabel={`${t('home.clubTitle')}. ${t('home.clubBody')}`}
      style={styles.club}
    >
      <Tile icon="crown" size={46} background="#FFFFFF" color="#315CF5" />
      <View style={styles.f1}>
        <Text variant="label" tone="#172554" style={styles.f16}>
          {t('home.clubTitle')}
        </Text>
        <Text variant="caption" tone="#172554">
          {t('home.clubBody')}
        </Text>
      </View>
      <Icon name="chev" size="s" color="#172554" />
    </PressableScale>
  );
}

function OurPromise() {
  const t = useTranslations();
  const { colors } = useTheme();
  const items = [
    { icon: 'drop', title: t('home.promiseClean'), body: t('home.promiseCleanBody') },
    { icon: 'clock', title: t('home.promiseTime'), body: t('home.promiseTimeBody') },
    { icon: 'heart', title: t('home.promiseCare'), body: t('home.promiseCareBody') },
  ] as const;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={styles.bleed}
      contentContainerStyle={styles.hscroll}
    >
      {items.map((item) => (
        <Card key={item.title} style={styles.promise}>
          <Tile
            icon={item.icon}
            size={40}
            iconSize="s"
            background={colors['tint-1']}
            color={colors.primary}
          />
          <Text variant="label" style={styles.f15}>
            {item.title}
          </Text>
          <Text variant="caption" tone="muted">
            {item.body}
          </Text>
        </Card>
      ))}
    </ScrollView>
  );
}

function RepeatLast() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const past = useOrders('past');
  const reorder = useReorder();
  const last = past.data?.items.find((o) => o.status === 'DELIVERED');
  if (!last) return null;
  return (
    <Card style={styles.repeat}>
      <Tile icon="route" size={46} background={colors['tint-2']} color={colors.sky} />
      <View style={styles.f1}>
        <Text variant="label" style={styles.f15}>
          {t('home.repeat')}
        </Text>
        <Text variant="caption" tone="muted" numberOfLines={1}>
          {t('home.repeatBody', {
            summary: `${f.pieces(last.pieces)} · ${last.summary}`,
            total: f.money(last.total),
          })}
        </Text>
      </View>
      <Button
        title={t('home.reorder')}
        variant="secondary"
        small
        loading={reorder.isPending}
        onPress={() =>
          reorder.mutate(last.id, {
            onSuccess: () => {
              toast.show(t('home.reordered'));
              router.push(ROUTES.basket);
            },
          })
        }
      />
    </Card>
  );
}

/** Home tab (prototype `home`). Guests see everything except their own orders. */
export function HomeScreen() {
  const t = useTranslations();
  const session = useSession();
  const me = useMe();
  const greeting = me.data
    ? t('home.greeting', { name: me.data.name.split(' ')[0] ?? '' })
    : t('home.greetingGuest');
  return (
    <>
      <Screen
        title={t('onboarding.slide1Title')}
        barTitle=""
        back={false}
        leading={<PickupAddress />}
        trailing={<HeaderActions />}
        above={
          <Text tone="muted" weight={600}>
            {greeting}
          </Text>
        }
        bottomInset={TAB_BAR_SPACE}
      >
        <Hero />
        {session.signedIn ? <LiveOrder /> : null}
        <SectionHeader title={t('home.services')} aside={t('home.perPiece')} />
        <Services />
        <ClubBanner />
        <Text variant="heading" accessibilityRole="header">
          {t('home.promise')}
        </Text>
        <OurPromise />
        {session.signedIn ? <RepeatLast /> : null}
      </Screen>
      {session.signedIn ? <RiderNearPush /> : null}
    </>
  );
}

const styles = StyleSheet.create({
  f1: { flex: 1, gap: 4 },
  f15: { fontSize: 15 },
  f16: { fontSize: 16 },
  row8: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pickup: { maxWidth: 240, minHeight: 44, justifyContent: 'center' },
  pickupRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  hero: {
    borderRadius: 30,
    padding: 22,
    minHeight: 214,
    overflow: 'hidden',
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #172554)',
  },
  heroGlow: {
    position: 'absolute',
    right: -60,
    top: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(157,184,255,0.18)',
  },
  heroCopy: { maxWidth: 190, gap: 8 },
  heroTitle: { fontSize: 25, lineHeight: 28 },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 16,
    height: 44,
    borderRadius: 16,
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 2,
  },
  heroButtonLabel: { fontSize: 14 },
  heroArt: { position: 'absolute', right: -26, bottom: -14 },
  live: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  liveBody: { flex: 1, gap: 8 },
  services: { flexDirection: 'row', gap: 10 },
  service: { flex: 1, alignItems: 'center', gap: 8 },
  serviceTile: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 22,
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  club: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 24,
    padding: 16,
    backgroundColor: '#9DB8FF',
  },
  bleed: { marginHorizontal: -20 },
  hscroll: { paddingHorizontal: 20, paddingVertical: 2, gap: 10 },
  promise: { width: 200, gap: 8 },
  repeat: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
