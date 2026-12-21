import { useAssignRider, useDispatch } from '@dhulai/api-client';
import type { Dispatch } from '@dhulai/contracts';
import {
  Avatar,
  Button,
  Card,
  GlassView,
  Icon,
  MapDrawing,
  PressableScale,
  Radio,
  StatusPill,
  Text,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { BackButton } from '@/components/screen';
import { useFormat } from '@/lib/format';

const SHEET = 420;

function DispatchBody({ data }: { data: Dispatch }) {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const assign = useAssignRider();
  const [picked, setPicked] = useState(data.candidates[0]?.riderId ?? null);
  const mapH = height - SHEET + 36;
  const chosen = data.candidates.find((c) => c.riderId === picked);
  const filter = data.order.filter ?? 'pickup';

  const confirm = () => {
    if (!chosen) return;
    assign.mutate(
      { orderId: data.order.id, riderId: chosen.riderId },
      {
        onSuccess: () => {
          toast.show(t('admin.assign.done'));
          router.back();
        },
        onError: () => toast.show(t('app.errorBody')),
      },
    );
  };

  return (
    <View style={styles.root}>
      <View
        style={[styles.map, { height: mapH }]}
        accessible
        accessibilityLabel={t('admin.assign.map')}
      >
        <MapDrawing />
        <View
          style={[
            styles.order,
            { left: data.orderPoint[0] * width - 20, top: data.orderPoint[1] * mapH - 20 },
          ]}
        >
          <Icon name="box" size="s" color="#13204A" />
        </View>
        {data.candidates.map((c) => {
          const on = c.riderId === picked;
          return (
            <PressableScale
              key={c.riderId}
              onPress={() => setPicked(c.riderId)}
              accessibilityRole="button"
              accessibilityLabel={c.name}
              style={[
                styles.pin,
                {
                  left: c.point[0] * width - 22,
                  top: c.point[1] * mapH - 22,
                  backgroundColor: on ? '#315CF5' : '#FFFFFF',
                  transform: [{ scale: on ? 1.15 : 1 }],
                },
              ]}
            >
              <Text variant="caption" weight={700} tone={on ? '#9DB8FF' : '#315CF5'}>
                {c.initials}
              </Text>
            </PressableScale>
          );
        })}
      </View>
      <View style={[styles.top, { top: insets.top + 8 }]}>
        <BackButton />
        <GlassView level="control" style={styles.live}>
          <Text variant="caption" weight={600}>
            {t('admin.assign.live', { count: data.ridersLive })}
          </Text>
        </GlassView>
      </View>
      <View
        style={[styles.sheet, { backgroundColor: colors.sheet, paddingBottom: insets.bottom + 16 }]}
      >
        <View style={[styles.grab, { backgroundColor: colors.rim }]} />
        <View style={styles.row}>
          <View style={styles.flex}>
            <Text variant="heading" weight={700}>
              {t('admin.assign.title', { number: data.order.number })}
            </Text>
            <Text variant="caption" tone="muted">
              {data.order.area} · {f.window(data.order.window)} · {data.order.paymentLabel}
            </Text>
          </View>
          <StatusPill
            tone={filter === 'unassigned' ? 'warning' : 'info'}
            label={t(`admin.orders.status.${filter}`)}
          />
        </View>
        <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
          {data.candidates.map((c) => {
            const on = c.riderId === picked;
            return (
              <PressableScale
                key={c.riderId}
                onPress={() => setPicked(c.riderId)}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
              >
                <Card selected={on} style={styles.candidate}>
                  <Avatar
                    name={c.name}
                    size={40}
                    background={on ? '#315CF5' : colors.soft}
                    color={on ? '#FFFFFF' : colors.ink}
                  />
                  <View style={styles.flex}>
                    <Text weight={700}>{c.name}</Text>
                    <Text variant="caption" tone="muted">
                      {t('admin.assign.candidate', {
                        km: c.distanceKm,
                        load: t(`admin.assign.load.${c.load}`, { count: c.queued }),
                        rating: c.rating.toFixed(1),
                      })}
                    </Text>
                  </View>
                  <Radio selected={on} accessibilityLabel={c.name} />
                </Card>
              </PressableScale>
            );
          })}
        </ScrollView>
        <Button
          title={
            chosen
              ? t('admin.assign.assign', { name: chosen.name.split(' ')[0] ?? '' })
              : t('admin.assign.none')
          }
          fullWidth
          disabled={!chosen}
          loading={assign.isPending}
          onPress={confirm}
          testID="assign"
        />
      </View>
    </View>
  );
}

/** Assign rider (prototype `a-assign`): riders on the map, distance and load, one tap to assign. */
export function AssignScreen({ orderId }: { orderId: string }) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch(orderId);
  if (dispatch.data) return <DispatchBody data={dispatch.data} />;
  return (
    <View style={[styles.fallback, { paddingTop: insets.top + 60 }]}>
      {dispatch.isError ? (
        <ErrorBlock onRetry={() => void dispatch.refetch()} />
      ) : (
        <LoadingBlocks rows={3} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fallback: { flex: 1, paddingHorizontal: 20 },
  map: { position: 'absolute', left: 0, right: 0, top: 0, overflow: 'hidden' },
  order: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#E2C58A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 0 0 3px #FFFFFF, 0 8px 18px rgba(0,0,0,0.2)',
  },
  top: {
    position: 'absolute',
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  live: { borderRadius: 999, paddingHorizontal: 16, paddingVertical: 10 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: SHEET,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  flex: { flex: 1 },
  list: { gap: 8 },
  candidate: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
});
