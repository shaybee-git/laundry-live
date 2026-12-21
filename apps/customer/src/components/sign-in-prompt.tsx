import { Button, EmptyState } from '@dhulai/ui';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';

/** What guests see where a screen needs an account. */
export function SignInPrompt({ body }: { body?: string }) {
  const t = useTranslations();
  return (
    <View style={styles.wrap}>
      <EmptyState title={t('app.signInToContinue')} body={body ?? t('app.signInBody')} />
      <Button
        title={t('app.signIn')}
        onPress={() => router.push(ROUTES.signIn)}
        style={styles.button}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12, alignItems: 'center', paddingTop: 24 },
  button: { alignSelf: 'center' },
});
