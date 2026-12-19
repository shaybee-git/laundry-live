import { useRiderTask, useTaskAction } from '@dhulai/api-client';
import type { RiderTaskDetail } from '@dhulai/contracts';
import { Avatar, Icon, IconButton, SlideToConfirm, StatusPill, Text, useToast } from '@dhulai/ui';
import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { BackButton } from '@/components/screen';
import { RIDER_COLORS } from '@/constants/colors';
import { NavMap } from './nav-map';
import { stepRoute } from '../utils/task-copy';

/** Opens the address in the phone's maps app (Google Maps in-app arrives in Phase 8). */
const openInMaps = (task: RiderTaskDetail) =>
  void Linking.openURL(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${task.address}, ${task.area}, Lahore`)}`,
  );

/**
 * Turn card, map and the slide-to-arrive sheet (prototype `r-nav`). Opening it
 * tells the server the rider is on the way; sliding marks arrival and opens
 * the step for this task.
 */
export function NavigationView({ taskId, back }: { taskId: string; back: boolean }) {
  const t = useTranslations();
  const toast = useToast();
  const insets = useSafeAreaInsets();
  const query = useRiderTask(taskId);
  const action = useTaskAction();
  const started = useRef<string | null>(null);
  const task = query.data;

  useEffect(() => {
    if (!task || task.arrived || started.current === task.id) return;
    started.current = task.id;
    action.mutate({ kind: 'start', taskId: task.id });
  }, [task, action]);

  if (!task) {
    return (
      <View style={[styles.fallback, { paddingTop: insets.top + 60 }]}>
        {query.isError ? (
          <ErrorBlock onRetry={() => void query.refetch()} />
        ) : (
          <LoadingBlocks rows={3} />
        )}
      </View>
    );
  }

  const arrive = () =>
    action.mutate(
      { kind: 'arrive', taskId: task.id },
      {
        onSuccess: () => router.push(stepRoute(task)),
        onError: () => toast.show(t('app.errorBody')),
      },
    );

  const kind = t(`partner.kind.${task.kind}`);
  return (
    <View style={styles.root}>
      <NavMap kind={task.kind} label={t('partner.nav.map', { place: task.placeName })} />
      <View style={[styles.top, { top: insets.top + 8 }]}>
        {back ? <BackButton /> : null}
        <View style={styles.turn}>
          <View style={styles.turnTile}>
            <Icon name="nav" size="l" color={RIDER_COLORS.navy} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.metres} tone={RIDER_COLORS.white}>
              {t('partner.nav.metres', { metres: task.turn.metres })}
            </Text>
            <Text variant="caption" tone="#C7D6FF">
              {t('partner.nav.turn', { street: task.turn.street })}
            </Text>
          </View>
        </View>
      </View>
      <View
        style={[
          styles.sheet,
          { paddingBottom: Math.max(28, insets.bottom + 16) + (back ? 0 : 84) },
        ]}
      >
        <View style={styles.grab} />
        <View style={styles.row}>
          <View style={styles.gap4}>
            <StatusPill tone="warning" label={`${kind} · ${task.orderNumber}`} />
            <Text variant="heading" weight={700} tone={RIDER_COLORS.ink}>
              {t('partner.nav.eta', { minutes: task.etaMinutes, km: task.distanceKm })}
            </Text>
          </View>
          <IconButton
            icon="route"
            accessibilityLabel={t('partner.nav.openMaps')}
            onPress={() => openInMaps(task)}
          />
        </View>
        <View style={styles.contact}>
          <Avatar name={task.contact.name} size={44} />
          <View style={styles.flex}>
            <Text weight={700} tone={RIDER_COLORS.ink}>
              {task.contact.name}
            </Text>
            <Text variant="caption" tone={RIDER_COLORS.slate} numberOfLines={2}>
              {task.contact.note || task.address}
            </Text>
          </View>
          <Pressable
            onPress={() => toast.show(t('partner.nav.callLater'))}
            accessibilityRole="button"
            accessibilityLabel={t('partner.nav.call', { name: task.contact.name })}
            style={styles.call}
          >
            <Icon name="phone" color={RIDER_COLORS.white} />
          </Pressable>
        </View>
        <SlideToConfirm
          label={t('partner.nav.slide')}
          onConfirm={arrive}
          disabled={action.isPending}
          testID="slide-arrive"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fallback: { flex: 1, paddingHorizontal: 20 },
  top: { position: 'absolute', left: 16, right: 16, gap: 10 },
  turn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 28,
    padding: 14,
    backgroundColor: 'rgba(19,32,74,0.9)',
    boxShadow: '0 18px 40px rgba(0,0,0,0.3)',
  },
  turnTile: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: RIDER_COLORS.periwinkle,
    alignItems: 'center',
    justifyContent: 'center',
  },
  metres: { fontSize: 24, fontWeight: '700' },
  flex: { flex: 1 },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    backgroundColor: RIDER_COLORS.white,
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 14,
  },
  grab: { alignSelf: 'center', width: 40, height: 5, borderRadius: 3, backgroundColor: '#E2E8F5' },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  gap4: { gap: 4, alignItems: 'flex-start' },
  contact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 24,
    backgroundColor: '#EDF2FF',
  },
  call: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#315CF5',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
