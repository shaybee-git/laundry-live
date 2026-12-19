import { IconButton, useTheme } from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';

/** Theme toggle in every tab header (prototype `themeBtn`), plus the way to Account. */
export function HeaderActions({ account = false }: { account?: boolean }) {
  const t = useTranslations();
  const { scheme, setPreference } = useTheme();
  return (
    <View style={styles.row}>
      <IconButton
        icon={scheme === 'dark' ? 'sun' : 'moon'}
        accessibilityLabel={t('admin.common.theme')}
        onPress={() => setPreference(scheme === 'dark' ? 'light' : 'dark')}
        testID="theme-toggle"
      />
      {account ? (
        <IconButton
          icon="user"
          accessibilityLabel={t('admin.account.title')}
          onPress={() => router.push(ROUTES.account)}
          testID="open-account"
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({ row: { flexDirection: 'row', gap: 8 } });
