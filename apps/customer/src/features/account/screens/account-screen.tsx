import { useCareProfile, useMe, useUpdateMe, useWallet } from '@dhulai/api-client';
import {
  Avatar,
  Button,
  Card,
  Icon,
  IconButton,
  ListGroup,
  ListRow,
  SegmentedControl,
  Text,
  THEME_PREFERENCES,
  type ThemePreference,
  Toggle,
  useTheme,
} from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ROUTES } from '@/constants/routes';
import { env } from '@/lib/env';
import { useFormat } from '@/lib/format';
import { useSession } from '@/lib/session';
import { EditProfileSheet } from '../components/edit-profile-sheet';
import { LogoutSheet } from '../components/logout-sheet';

function ProfileCard() {
  const t = useTranslations();
  const f = useFormat();
  const me = useMe();
  const [editing, setEditing] = useState(false);
  if (!me.data) return null;
  return (
    <View style={styles.profile}>
      <Avatar name={me.data.name} size={58} background="#9DB8FF" color="#172554" />
      <View style={styles.flex}>
        <Text variant="label" tone="#FFFFFF">
          {me.data.name}
        </Text>
        <Text variant="caption" tone="#C7D6FF">
          {f.phone(me.data.phone)}
        </Text>
      </View>
      <IconButton
        icon="edit"
        accessibilityLabel={t('account.edit')}
        flat
        color="#FFFFFF"
        style={styles.edit}
        onPress={() => setEditing(true)}
      />
      <EditProfileSheet
        key={editing ? 'open' : 'closed'}
        visible={editing}
        name={me.data.name}
        onClose={() => setEditing(false)}
      />
    </View>
  );
}

function Stats() {
  const t = useTranslations();
  const f = useFormat();
  const me = useMe();
  const wallet = useWallet();
  const stats = [
    { label: t('account.orders'), value: me.data ? String(me.data.stats.orders) : '–' },
    { label: t('account.wallet'), value: wallet.data ? f.money(wallet.data.balance) : '–' },
    { label: t('account.saved'), value: me.data ? f.money(me.data.stats.saved) : '–' },
  ];
  return (
    <View style={styles.stats}>
      {stats.map((s) => (
        <Card key={s.label} style={styles.stat}>
          <Text variant="caption" tone="muted">
            {s.label}
          </Text>
          <Text variant="label" tabular>
            {s.value}
          </Text>
        </Card>
      ))}
    </View>
  );
}

function AppearanceRow() {
  const t = useTranslations();
  const { colors, preference, setPreference } = useTheme();
  return (
    <View style={styles.themeRow}>
      <View style={styles.inlineRow}>
        <Icon name="moon" color={colors.primary} />
        <Text weight={600} style={styles.flex}>
          {t('theme.title')}
        </Text>
      </View>
      <SegmentedControl<ThemePreference>
        accessibilityLabel={t('theme.title')}
        value={preference}
        onChange={setPreference}
        options={THEME_PREFERENCES.map((p) => ({ value: p, label: t(`theme.${p}`) }))}
      />
    </View>
  );
}

/** Account tab (prototype `account`). Appearance replaces the Language row while Urdu is on hold. */
export function AccountScreen() {
  const t = useTranslations();
  const f = useFormat();
  const { colors } = useTheme();
  const session = useSession();
  const me = useMe();
  const wallet = useWallet();
  const care = useCareProfile();
  const updateMe = useUpdateMe();
  const [logout, setLogout] = useState(false);

  const careValue = care.data
    ? t('account.careValue', {
        detergent: t(`care.${care.data.detergent}`),
        shirts: t(`care.${care.data.shirts}`),
      })
    : undefined;

  return (
    <Screen title={t('account.title')} back={false}>
      {session.signedIn ? (
        <>
          <ProfileCard />
          <Stats />
          <ListGroup>
            <ListRow
              icon="wallet"
              title={t('account.wallet')}
              value={wallet.data ? f.money(wallet.data.balance) : undefined}
              onPress={() => router.push(ROUTES.wallet)}
            />
            <ListRow
              icon="leaf"
              title={t('account.care')}
              value={careValue}
              onPress={() => router.push(ROUTES.care)}
            />
            <ListRow
              icon="pin"
              title={t('account.addresses')}
              value={me.data ? String(me.data.savedAddresses) : undefined}
              onPress={() => router.push(ROUTES.address)}
            />
            <ListRow
              icon="card"
              title={t('account.payments')}
              value={me.data?.paymentSummary}
              onPress={() => router.push(ROUTES.payment)}
            />
          </ListGroup>
          <Card style={styles.group}>
            <View style={styles.inlineRow}>
              <Icon name="bell" color={colors.primary} />
              <Text weight={600} style={styles.flex}>
                {t('account.updates')}
              </Text>
              <Toggle
                accessibilityLabel={t('account.updates')}
                value={me.data?.orderUpdates ?? true}
                disabled={!me.data || updateMe.isPending}
                onChange={(orderUpdates) => updateMe.mutate({ orderUpdates })}
              />
            </View>
            <View style={[styles.hr, { backgroundColor: colors.rim }]} />
            <AppearanceRow />
          </Card>
        </>
      ) : (
        <>
          <Card style={styles.guest}>
            <Text variant="label">{t('account.guestTitle')}</Text>
            <Text variant="caption" tone="muted">
              {t('account.guestBody')}
            </Text>
            <Button title={t('app.signIn')} onPress={() => router.push(ROUTES.signIn)} />
          </Card>
          <Card style={styles.group}>
            <AppearanceRow />
          </Card>
        </>
      )}
      <ListGroup>
        <ListRow icon="help" title={t('account.help')} onPress={() => router.push(ROUTES.help)} />
        {env.appEnv === 'development' ? (
          <ListRow
            icon="layers"
            title={t('account.devTools')}
            onPress={() => router.push('/dev')}
          />
        ) : null}
      </ListGroup>
      {session.signedIn ? (
        <Card style={styles.group}>
          <Pressable
            onPress={() => setLogout(true)}
            accessibilityRole="button"
            style={styles.inlineRow}
            testID="logout"
          >
            <Icon name="logout" color={colors['danger-fg']} />
            <Text weight={700} tone={colors['danger-fg']} style={styles.flex}>
              {t('account.logout')}
            </Text>
          </Pressable>
        </Card>
      ) : null}
      <LogoutSheet visible={logout} onClose={() => setLogout(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 28,
    padding: 16,
    backgroundImage: 'linear-gradient(150deg, #3D6BFF, #172554)',
  },
  edit: { backgroundColor: 'rgba(255,255,255,0.12)' },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, paddingVertical: 12, paddingHorizontal: 14 },
  group: { paddingVertical: 4, paddingHorizontal: 16 },
  inlineRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 12 },
  themeRow: { paddingBottom: 14 },
  hr: { height: 1 },
  guest: { gap: 8 },
});
