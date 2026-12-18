import { useMarkAllRead, useNotifications } from '@dhulai/api-client';
import type { AppNotification } from '@dhulai/contracts';
import { EmptyState, IconButton, SegmentedControl, Text, useTheme } from '@dhulai/ui';
import { type Href, router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { SignInPrompt } from '@/components/sign-in-prompt';
import { Tile } from '@/components/tile';
import { useFormat } from '@/lib/format';
import { asIcon } from '@/lib/icons';
import { useSession } from '@/lib/session';

type Filter = 'all' | 'order' | 'offer';
const MINUTE = 60_000;

function useAgo() {
  const t = useTranslations();
  const f = useFormat();
  return (iso: string, now = Date.now()) => {
    const minutes = Math.max(1, Math.round((now - new Date(iso).getTime()) / MINUTE));
    if (minutes < 60) return t('notificationsScreen.minutesAgo', { count: minutes });
    if (minutes < 24 * 60)
      return t('notificationsScreen.hoursAgo', { count: Math.round(minutes / 60) });
    if (minutes < 48 * 60) return t('notificationsScreen.yesterday');
    return f.day(iso);
  };
}

function Item({ item }: { item: AppNotification }) {
  const ago = useAgo();
  const { colors } = useTheme();
  return (
    <PressableCard
      // The contract only allows in-app paths, so the link is a route in this app.
      onPress={() => router.push(item.link as Href)}
      accessibilityLabel={`${item.title}. ${item.body}`}
      style={styles.item}
    >
      <Tile icon={asIcon(item.icon, 'bell')} background={colors['tint-1']} color={colors.primary} />
      <View style={styles.flex}>
        <Text weight={700}>{item.title}</Text>
        <Text variant="caption" tone="muted">
          {item.body}
        </Text>
      </View>
      <View style={styles.side}>
        <Text variant="caption" tone="muted">
          {ago(item.at)}
        </Text>
        {!item.read ? <View style={[styles.dot, { backgroundColor: '#315CF5' }]} /> : null}
      </View>
    </PressableCard>
  );
}

/** Notification centre (prototype `notif`): filters, tap to jump, mark all read. */
export function NotificationsScreen() {
  const t = useTranslations();
  const session = useSession();
  const notifications = useNotifications();
  const markAll = useMarkAllRead();
  const [filter, setFilter] = useState<Filter>('all');

  return (
    <Screen
      title={t('notificationsScreen.title')}
      trailing={
        session.signedIn ? (
          <IconButton
            icon="check"
            accessibilityLabel={t('notificationsScreen.markAllRead')}
            disabled={!notifications.data?.unread}
            onPress={() => markAll.mutate()}
          />
        ) : undefined
      }
    >
      {!session.signedIn ? (
        <SignInPrompt />
      ) : (
        <>
          <SegmentedControl<Filter>
            accessibilityLabel={t('notificationsScreen.filter')}
            value={filter}
            onChange={setFilter}
            options={[
              { value: 'all', label: t('notificationsScreen.all') },
              { value: 'order', label: t('notificationsScreen.orders') },
              { value: 'offer', label: t('notificationsScreen.offers') },
            ]}
          />
          <QueryState query={notifications} rows={5}>
            {(data) => {
              const items = data.items.filter((n) => filter === 'all' || n.kind === filter);
              return items.length ? (
                items.map((n) => <Item key={n.id} item={n} />)
              ) : (
                <EmptyState
                  title={t('notificationsScreen.empty')}
                  body={t('notificationsScreen.emptyBody')}
                />
              );
            }}
          </QueryState>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  side: { alignItems: 'flex-end', gap: 6 },
  dot: { width: 9, height: 9, borderRadius: 5, boxShadow: '0 0 0 4px rgba(49,92,245,0.18)' },
});
