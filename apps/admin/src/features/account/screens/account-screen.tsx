import { useAdminMe } from '@dhulai/api-client';
import type { AdminMe } from '@dhulai/contracts';
import {
  Avatar,
  Card,
  Icon,
  PressableScale,
  SegmentedControl,
  StatusPill,
  Text,
  THEME_PREFERENCES,
  type ThemePreference,
  useTheme,
} from '@dhulai/ui';
import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { QueryState } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { endSession, useSession } from '@/lib/session';

function Body({ me }: { me: AdminMe }) {
  const t = useTranslations();
  const { colors, preference, setPreference } = useTheme();
  const line = { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.rim };
  return (
    <>
      <Card style={styles.head}>
        <Avatar name={me.name} size={62} />
        <View style={styles.flex}>
          <Text variant="label" weight={700}>
            {me.name}
          </Text>
          <Text variant="caption" tone="muted">
            {me.email}
          </Text>
          <View style={styles.pill}>
            <StatusPill tone="info" label={t(`admin.account.role.${me.role}`)} />
          </View>
        </View>
      </Card>
      <Card style={styles.gap8}>
        <Text weight={700}>{t('admin.account.permissions')}</Text>
        <View style={styles.perms}>
          {me.permissions.map((p) => (
            <StatusPill key={p} tone="success" label={t(`admin.account.permission.${p}`)} />
          ))}
        </View>
      </Card>
      <View style={styles.gap8}>
        <Text variant="label" weight={600}>
          {t('theme.title')}
        </Text>
        <SegmentedControl<ThemePreference>
          accessibilityLabel={t('theme.title')}
          value={preference}
          onChange={setPreference}
          options={THEME_PREFERENCES.map((p) => ({ value: p, label: t(`theme.${p}`) }))}
        />
      </View>
      <Card style={styles.list}>
        {me.permissions.includes('settings') ? (
          <PressableScale
            onPress={() => router.push(ROUTES.settings)}
            accessibilityRole="button"
            style={styles.line}
            testID="open-settings"
          >
            <Icon name="filter" color={colors.primary} />
            <Text weight={600} style={styles.flex}>
              {t('admin.settings.title')}
            </Text>
            <Icon name="chev" size="s" color={colors.muted} />
          </PressableScale>
        ) : null}
        <PressableScale
          onPress={endSession}
          accessibilityRole="button"
          style={[styles.line, me.permissions.includes('settings') && line]}
          testID="sign-out"
        >
          <Icon name="logout" color={colors['danger-fg']} />
          <Text weight={700} tone={colors['danger-fg']} style={styles.flex}>
            {t('admin.account.signOut')}
          </Text>
        </PressableScale>
      </Card>
    </>
  );
}

/** The admin's own account (owner decision O2): who you are, what you can do, appearance, sign out. */
export function AccountScreen() {
  const t = useTranslations();
  const me = useAdminMe();
  const session = useSession();
  if (!session.signedIn) return <Redirect href={ROUTES.signIn} />;
  return (
    <Screen title={t('admin.account.title')}>
      <QueryState query={me} rows={3}>
        {(data) => <Body me={data} />}
      </QueryState>
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  pill: { alignSelf: 'flex-start', marginTop: 4 },
  gap8: { gap: 8 },
  perms: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  list: { paddingVertical: 4, paddingHorizontal: 16, gap: 0 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 56 },
  flex: { flex: 1 },
});
