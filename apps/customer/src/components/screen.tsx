import { IconButton, LargeTitleScroll } from '@dhulai/ui';
import { router } from 'expo-router';
import { type ReactNode } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { ROUTES } from '@/constants/routes';
import { OfflineBanner } from './offline-banner';

export interface ScreenProps {
  /** Large title in the content (prototype `.lt`). */
  title: string;
  /** Small title in the bar, when it differs ("Basket" over "Your basket"). */
  barTitle?: string;
  /** Above the large title: a logo or a greeting. */
  above?: ReactNode;
  /** Replaces the back button (Home's pickup address). */
  leading?: ReactNode;
  /** Tab screens have no back button. */
  back?: boolean;
  trailing?: ReactNode;
  /** Fixed bottom area (prototype `.ft`): totals and the main button. */
  footer?: ReactNode;
  /** Extra space under the content, for docks and tab bars. */
  bottomInset?: number;
  children: ReactNode;
}

export function goBack(): void {
  if (router.canGoBack()) router.back();
  else router.replace(ROUTES.home);
}

export function BackButton() {
  const t = useTranslations();
  return <IconButton icon="back" accessibilityLabel={t('common.back')} onPress={goBack} />;
}

/** The standard customer screen: large title, glass bar on scroll, content, optional footer. */
export function Screen({
  title,
  barTitle,
  above,
  leading,
  back = true,
  trailing,
  footer,
  bottomInset,
  children,
}: ScreenProps) {
  const bottom = bottomInset ?? (footer ? 190 : 130);
  return (
    // Edge-to-edge Android no longer resizes the window for the keyboard, so the
    // screen makes room itself: the scroll area shrinks and the footer rides up.
    <KeyboardAvoidingView behavior="padding" style={styles.root}>
      <LargeTitleScroll
        title={title}
        barTitle={barTitle}
        above={above}
        leading={leading ?? (back ? <BackButton /> : undefined)}
        trailing={trailing}
        contentContainerStyle={{ paddingBottom: bottom }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>{children}</View>
      </LargeTitleScroll>
      {footer}
      <OfflineBanner />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingHorizontal: 20, gap: 16 },
});
