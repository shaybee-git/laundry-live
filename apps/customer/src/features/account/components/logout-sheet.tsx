import { BottomSheet, Button, Text, useToast } from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { endSession } from '@/lib/session';

/** Confirms logging out (prototype log out sheet). */
export function LogoutSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const t = useTranslations();
  const toast = useToast();
  return (
    <BottomSheet visible={visible} onClose={onClose} title={t('account.logoutTitle')}>
      <Text tone="muted">{t('account.logoutBody')}</Text>
      <View style={styles.actions}>
        <Button
          title={t('account.logout')}
          fullWidth
          onPress={() => {
            onClose();
            endSession();
            toast.show(t('account.signedOut'));
            router.replace(ROUTES.home);
          }}
          testID="confirm-logout"
        />
        <Button title={t('account.stay')} variant="secondary" fullWidth onPress={onClose} />
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({ actions: { gap: 10 } });
