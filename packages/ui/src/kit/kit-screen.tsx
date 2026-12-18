import { type Locale } from '@dhulai/i18n';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '../components/button';
import { SegmentedControl } from '../components/segmented-control';
import { Text } from '../components/text';
import { useLocale } from '../i18n/locale-context';
import { Confetti } from '../motion/confetti';
import { LargeTitleScroll } from '../navigation/large-title-scroll';
import { BottomSheet } from '../overlays/bottom-sheet';
import { PushBanner } from '../overlays/push-banner';
import { useToast } from '../overlays/toast';
import { type ThemePreference, useTheme } from '../theme/theme-context';
import { KitCapture, KitComponents, KitPatterns } from './kit-components';
import { KitBrand, KitColour, KitGlass, KitIcons, KitTypography } from './kit-foundations';
import { KitCharts, KitMotion } from './kit-motion';
import { KitRow, KitSection } from './kit-section';

/**
 * Every kit component on one screen, in the order of the prototype's "UI kit"
 * tab, with live theme and language switches. Mounted at /kit in each app.
 */
export function KitScreen() {
  const t = useTranslations();
  const { preference, setPreference } = useTheme();
  const { locale, setLocale } = useLocale();
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [push, setPush] = useState(false);
  const [party, setParty] = useState(0);

  return (
    <View style={styles.root}>
      <LargeTitleScroll title={t('kit.title')} contentContainerStyle={styles.content}>
        <View style={styles.controls}>
          <Text variant="caption" tone="muted">
            {t('theme.title')}
          </Text>
          <SegmentedControl<ThemePreference>
            accessibilityLabel={t('theme.title')}
            value={preference}
            onChange={setPreference}
            options={[
              { value: 'light', label: t('theme.light') },
              { value: 'dark', label: t('theme.dark') },
              { value: 'system', label: t('theme.system') },
            ]}
          />
          <Text variant="caption" tone="muted">
            {t('language.title')}
          </Text>
          <SegmentedControl<Locale>
            accessibilityLabel={t('language.title')}
            value={locale}
            onChange={setLocale}
            options={[
              { value: 'en', label: t('language.en') },
              { value: 'ur', label: t('language.ur') },
            ]}
          />
        </View>
        <KitBrand />
        <KitColour />
        <KitTypography />
        <KitGlass />
        <KitComponents />
        <KitSection title={t('kit.overlays')} lead={t('kit.overlaysLead')}>
          <KitRow>
            <Button
              title={t('kit.openSheet')}
              variant="secondary"
              small
              onPress={() => setSheet(true)}
            />
            <Button
              title={t('kit.showToast')}
              variant="secondary"
              small
              onPress={() => toast.show(t('kit.toast'))}
            />
            <Button
              title={t('kit.showPush')}
              variant="secondary"
              small
              onPress={() => {
                setPush(true);
                setTimeout(() => setPush(false), 3500);
              }}
            />
          </KitRow>
        </KitSection>
        <KitPatterns />
        <KitCapture />
        <KitMotion onPlaceOrder={() => setParty((n) => n + 1)} />
        <KitCharts />
        <KitIcons />
      </LargeTitleScroll>
      {party > 0 ? <Confetti playKey={party} /> : null}
      <PushBanner
        visible={push}
        onPress={() => setPush(false)}
        title={`${t('common.appName')} · ${t('order.riderNearby', { name: 'Bilal', minutes: 6 })}`}
        body={t('order.onTheWay', { order: 'DH-10482' })}
      />
      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={t('kit.sheetTitle')}>
        <Text variant="body" tone="muted">
          {t('kit.sheetBody')}
        </Text>
        <Button title={t('common.close')} fullWidth onPress={() => setSheet(false)} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { paddingBottom: 120 },
  controls: { paddingHorizontal: 20, gap: 8 },
});
