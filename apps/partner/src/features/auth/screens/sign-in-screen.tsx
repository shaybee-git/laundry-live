import { usePartnerRequestOtp } from '@dhulai/api-client';
import type { PartnerRole } from '@dhulai/contracts';
import type { IconName } from '@dhulai/tokens';
import { BrandMark, Button, Text, TextField, useTheme } from '@dhulai/ui';
import { normalizePkMobile } from '@dhulai/utils';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { PressableCard } from '@/components/pressable-card';
import { Screen } from '@/components/screen';
import { Tile } from '@/components/tile';
import { ROUTES } from '@/constants/routes';
import { useAuthError } from '../hooks/use-auth-error';

const ROLES: readonly { role: PartnerRole; icon: IconName }[] = [
  { role: 'rider', icon: 'bike' },
  { role: 'vendor', icon: 'store' },
];

/** One Partner app, role-based sign-in by phone and one-time code (prototype `p-auth`). */
export function SignInScreen() {
  const t = useTranslations();
  const { colors } = useTheme();
  const requestOtp = usePartnerRequestOtp();
  const authError = useAuthError();
  const [role, setRole] = useState<PartnerRole>('rider');
  const [number, setNumber] = useState('');
  const [error, setError] = useState<string | undefined>();

  const send = () => {
    const phone = normalizePkMobile(number);
    if (!phone) {
      setError(t('auth.invalidPhone'));
      return;
    }
    setError(undefined);
    requestOtp.mutate(
      { phone, role, purpose: 'sign_in' },
      {
        onSuccess: () => router.push(ROUTES.verify(phone, role, 'sign_in')),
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
        label={t('field.mobileNumber')}
        icon="phone"
        prefix="+92"
        value={number}
        onChangeText={setNumber}
        placeholder={role === 'rider' ? '301 774 0112' : '321 557 1200'}
        keyboardType="phone-pad"
        textContentType="telephoneNumber"
        autoComplete="tel"
        maxLength={14}
        error={error}
        onSubmitEditing={send}
        returnKeyType="send"
        testID="phone-input"
      />
      <Button
        title={t(role === 'rider' ? 'partner.auth.signInRider' : 'partner.auth.signInVendor')}
        fullWidth
        loading={requestOtp.isPending}
        onPress={send}
        testID="send-code"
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
  register: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4 },
});
