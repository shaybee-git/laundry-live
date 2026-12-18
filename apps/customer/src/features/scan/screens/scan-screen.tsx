import { useBasket, useCatalog, useSetBasketItem } from '@dhulai/api-client';
import type { CatalogItem } from '@dhulai/contracts';
import {
  Button,
  Icon,
  IconButton,
  ShirtOrbit,
  StatusPill,
  Text,
  successHaptic,
  useToast,
} from '@dhulai/ui';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { goBack } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';

/**
 * What the simulated detection "finds" (prototype `scan`). Boxes are laid out
 * for a 334 pt wide viewfinder and scaled to the real one. Real image
 * recognition is not part of the mock phase; prices come from the catalog.
 */
const DETECTIONS = [
  { name: 'Shirt', icon: 'shirt', quantity: 2, box: [96, 64, 146, 150] },
  { name: 'Trousers', icon: 'pants', quantity: 1, box: [22, 248, 96, 80] },
  { name: 'Bedsheet', icon: 'bed', quantity: 1, box: [216, 246, 96, 80] },
] as const;
const SERVICE = 'laundry';
const STEP_MS = 900;
const BASE_WIDTH = 334;
const VIEWFINDER_HEIGHT = 360;
const INK = '#0F1A3D';
const MUTED = '#5A6A82';

function ScanLine({ height }: { height: number }) {
  const reduceMotion = useReducedMotion();
  const top = useSharedValue(height * 0.46);
  useEffect(() => {
    if (reduceMotion) return;
    top.set(height * 0.08);
    top.set(
      withRepeat(
        withTiming(height * 0.9, { duration: 1200, easing: Easing.inOut(Easing.ease) }),
        -1,
        true,
      ),
    );
  }, [height, reduceMotion, top]);
  const style = useAnimatedStyle(() => ({ top: top.get() }));
  return <Animated.View style={[styles.line, style]} pointerEvents="none" />;
}

const CORNERS = [
  { left: 14, top: 14, borderRightWidth: 0, borderBottomWidth: 0 },
  { right: 14, top: 14, borderLeftWidth: 0, borderBottomWidth: 0 },
  { left: 14, bottom: 14, borderRightWidth: 0, borderTopWidth: 0 },
  { right: 14, bottom: 14, borderLeftWidth: 0, borderTopWidth: 0 },
] as const;

/** Snap to quote: point the camera at a pile, items pop in, add them all in one tap. */
export function ScanScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const catalog = useCatalog();
  const basket = useBasket();
  const setItem = useSetBasketItem();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [found, setFound] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setFound((n) => {
        if (n + 1 >= DETECTIONS.length) clearInterval(timer);
        return Math.min(n + 1, DETECTIONS.length);
      });
    }, STEP_MS);
    return () => clearInterval(timer);
  }, []);

  const viewfinderWidth = width - 56;
  const scale = viewfinderWidth / BASE_WIDTH;
  const ready = found >= DETECTIONS.length;
  const cameraOn = permission?.granted === true;

  const rows = DETECTIONS.map((d) => {
    const item: CatalogItem | undefined = catalog.data?.items.find((i) => i.name === d.name);
    const price = item?.prices[SERVICE];
    return { ...d, item, lineTotal: price === undefined ? null : price * d.quantity };
  });
  const pieces = rows.reduce((sum, r) => sum + r.quantity, 0);
  const estimate = rows.reduce((sum, r) => sum + (r.lineTotal ?? 0), 0);
  const service = catalog.data?.services.find((s) => s.key === SERVICE)?.title ?? '';
  const canAdd = ready && rows.every((r) => r.item) && basket.data !== undefined;

  const addAll = async () => {
    if (!canAdd) return;
    setAdding(true);
    try {
      for (const r of rows) {
        if (!r.item) continue;
        const current =
          basket.data?.lines.find((l) => l.itemId === r.item?.id && l.service === SERVICE)
            ?.quantity ?? 0;
        await setItem.mutateAsync({
          itemId: r.item.id,
          service: SERVICE,
          quantity: current + r.quantity,
        });
      }
      successHaptic();
      toast.show(t('scan.added'));
      goBack();
      router.push(ROUTES.basket);
    } catch {
      toast.show(t('errors.generic'));
    } finally {
      setAdding(false);
    }
  };

  return (
    <View style={styles.root}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <IconButton
          icon="back"
          color="#fff"
          accessibilityLabel={t('common.back')}
          onPress={goBack}
        />
        <Text weight={700} style={styles.title}>
          {t('scan.title')}
        </Text>
        <IconButton
          icon="bolt"
          color="#fff"
          accessibilityLabel={t('scan.flash')}
          disabled={!cameraOn}
          onPress={() => setTorch((on) => !on)}
        />
      </View>

      <View style={[styles.viewfinder, { height: VIEWFINDER_HEIGHT }]}>
        {cameraOn ? (
          <CameraView style={StyleSheet.absoluteFill} facing="back" enableTorch={torch} />
        ) : (
          <>
            <View style={[StyleSheet.absoluteFill, styles.sampleBackdrop]} />
            <View style={[styles.sample, { top: VIEWFINDER_HEIGHT * 0.44 - 97 }]}>
              <ShirtOrbit width={230} />
            </View>
            <View style={[styles.sampleTile, { left: 32 * scale, top: 256 }]}>
              <Icon name="pants" size="l" color="#C7D6FF" />
            </View>
            <View style={[styles.sampleTile, { left: 226 * scale, top: 254 }]}>
              <Icon name="bed" size="l" color="#C7D6FF" />
            </View>
          </>
        )}
        {CORNERS.map((c, i) => (
          <View key={i} style={[styles.corner, c]} />
        ))}
        <ScanLine height={VIEWFINDER_HEIGHT} />
        {DETECTIONS.slice(0, found).map((d) => (
          <Animated.View
            key={d.name}
            entering={ZoomIn.springify().damping(14)}
            style={[
              styles.detection,
              { left: d.box[0] * scale, top: d.box[1], width: d.box[2] * scale, height: d.box[3] },
            ]}
          >
            <View style={styles.tag}>
              <Text variant="caption" weight={600} style={styles.tagText}>
                {d.quantity > 1 ? `${d.name} × ${d.quantity}` : d.name}
              </Text>
            </View>
          </Animated.View>
        ))}
        {!cameraOn ? (
          <View style={styles.cameraHint}>
            <Text variant="caption" style={styles.hintText}>
              {t('scan.noCamera')}
            </Text>
            {permission?.canAskAgain !== false ? (
              <Button
                small
                variant="secondary"
                title={t('scan.allowCamera')}
                onPress={() => void requestPermission()}
              />
            ) : null}
          </View>
        ) : null}
      </View>

      <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.grab} />
        <View style={styles.sheetHead}>
          <View style={styles.flex}>
            <Text variant="heading" tone={INK}>
              {ready ? t('scan.found', { count: pieces }) : t('scan.scanning')}
            </Text>
            <Text variant="caption" tone={MUTED}>
              {ready ? t('scan.estimate', { service, total: f.money(estimate) }) : t('scan.hold')}
            </Text>
          </View>
          <StatusPill
            tone={ready ? 'success' : 'info'}
            label={
              ready
                ? t('scan.ready')
                : t('scan.progress', { done: found, total: DETECTIONS.length })
            }
          />
        </View>
        {rows.map((r, i) => (
          <View key={r.name} style={[styles.row, { opacity: i < found ? 1 : 0.35 }]}>
            <View style={styles.rowTile}>
              <Icon name={asIcon(r.icon)} size="s" color="#315CF5" />
            </View>
            <Text weight={600} tone={INK} style={styles.flex}>
              {`${r.quantity} × ${r.item?.name ?? r.name}`}
            </Text>
            <Text weight={700} tone={INK}>
              {r.lineTotal === null ? '' : f.money(r.lineTotal)}
            </Text>
          </View>
        ))}
        <Text variant="caption" tone={MUTED}>
          {t('scan.simulated')}
        </Text>
        <Button
          title={t('scan.addAll')}
          fullWidth
          disabled={!canAdd}
          loading={adding}
          onPress={() => void addAll()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#060B1C' },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: { color: '#fff', fontSize: 17 },
  viewfinder: {
    marginHorizontal: 28,
    marginTop: 8,
    borderRadius: 36,
    overflow: 'hidden',
    backgroundColor: '#0B1533',
  },
  sample: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  sampleTile: {
    position: 'absolute',
    width: 76,
    height: 64,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  corner: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderWidth: 3,
    borderColor: '#fff',
    borderRadius: 6,
  },
  line: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundImage: 'linear-gradient(90deg, transparent, #7DD3FC, transparent)',
    boxShadow: '0 0 20px #7DD3FC',
  },
  sampleBackdrop: { backgroundImage: 'radial-gradient(circle at 50% 40%, #2B4AA8, #0B1533)' },
  detection: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#7DD3FC',
    borderRadius: 14,
    backgroundColor: 'rgba(125,211,252,0.08)',
  },
  tag: {
    position: 'absolute',
    top: -30,
    left: 0,
    backgroundColor: 'rgba(15,26,61,0.8)',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { color: '#fff', fontSize: 12 },
  cameraHint: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 18,
    alignItems: 'center',
    gap: 8,
  },
  hintText: { color: 'rgba(255,255,255,0.8)', textAlign: 'center' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
  },
  grab: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(15,26,61,0.18)',
  },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTile: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: '#E6EDFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
