import { usePartnerSignIn } from '@dhulai/api-client';
import type { PartnerRole } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import { BrandMark, Button, PasswordField, Text, TextField, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useRiderDarkDefault } from '@/hooks/use-rider-theme';
import { startSession } from '@/lib/session';
import { useAuthError } from '../hooks/use-auth-error';
import { toIdentifier } from '../utils/identifier';

const ROLES: readonly { role: PartnerRole; icon: IconName }[] = [
  { role: 'rider', icon: 'bike' },
  { role: 'vendor', icon: 'store' },
];

/**
 * One Partner app, role-based sign-in (prototype `p-auth`): email or mobile
 * number + password. Signing in never sends a code.
 */
export function SignInScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const signIn = usePartnerSignIn();
  const authError = useAuthError();
  const riderDark = useRiderDarkDefault();
  const [role, setRole] = useState<PartnerRole>('rider');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [idError, setIdError] = useState<string | undefined>();
  const [error, setError] = useState<string | undefined>();

  const submit = () => {
    const id = toIdentifier(identifier);
    setIdError(id ? undefined : t('auth.invalidIdentifier'));
    setError(password ? undefined : t('auth.passwordRequired'));
    if (!id || !password || signIn.isPending) return;
    signIn.mutate(
      { identifier: id, password, role },
      {
        onSuccess: (session) => {
          startSession(session.partnerId, session.role, id.startsWith('+92') ? id : null);
          if (session.role === 'rider') riderDark();
          if (router.canDismiss()) router.dismissAll();
          router.replace(ROUTES.start);
        },
        onError: (e) => setError(authError(e)),
      },
    );
  };

  return (
    <Screen
      back={false}
      title={t('partner.auth.title')}
      above={
        <View style={styles.brand}>
          <BrandMark width={52} />
          <Text variant="heading" weight={700}>
            {t('common.appName')}
          </Text>
          <View style={[styles.pill, { backgroundColor: colors['tint-1'] }]}>
            <Text variant="caption" weight={700} tone="primary">
              {t('partner.auth.partner')}
            </Text>
          </View>
        </View>
      }
    >
      <Text tone="muted">{t('partner.auth.body')}</Text>
      <View style={styles.roles} accessibilityRole="radiogroup">
        {ROLES.map((item) => {
          const selected = role === item.role;
          return (
            <View key={item.role} style={styles.role}>
              <PressableCard
                selected={selected}
                onPress={() => setRole(item.role)}
                accessibilityLabel={t(`partner.auth.${item.role}`)}
                testID={`role-${item.role}`}
                style={styles.roleCard}
              >
                <Tile
                  icon={item.icon}
                  size={46}
                  background={selected ? colors.primary : colors.soft}
                  color={selected ? colors['on-primary'] : colors.ink}
                />
                <Text weight={700}>{t(`partner.auth.${item.role}`)}</Text>
                <Text variant="caption" tone="muted">
                  {t(`partner.auth.${item.role}Body`)}
                </Text>
              </PressableCard>
            </View>
          );
        })}
      </View>
      <TextField
        label={t('field.emailOrMobile')}
        icon="user"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder={t('field.emailOrMobilePlaceholder')}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        textContentType="username"
        autoComplete="username"
        maxLength={254}
        error={idError}
        returnKeyType="next"
        testID="identifier-input"
      />
      <PasswordField
        purpose="current"
        label={t('field.password')}
        value={password}
        onChangeText={setPassword}
        error={error}
        onSubmitEditing={submit}
        returnKeyType="go"
        testID="password-input"
      />
      <View style={styles.forgot}>
        <Button
          title={t('auth.forgot')}
          variant="ghost"
          small
          onPress={() => router.push(ROUTES.forgotPassword)}
          testID="forgot"
        />
      </View>
      <Button
        title={t(role === 'rider' ? 'partner.auth.signInRider' : 'partner.auth.signInVendor')}
        fullWidth
        loading={signIn.isPending}
        onPress={submit}
        testID="sign-in"
      />
      <View style={styles.register}>
        <Text variant="caption" tone="muted">
          {t('partner.auth.newRider')}
        </Text>
        <Button
          title={t('partner.auth.register')}
          variant="ghost"
          small
          onPress={() => router.push(ROUTES.register)}
          testID="register"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  roles: { flexDirection: 'row', gap: 8 },
  role: { flex: 1 },
  roleCard: { gap: 10, alignItems: 'flex-start' },
  forgot: { alignItems: 'flex-end', marginTop: -8 },
  register: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
});
