import { type ReactNode, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Button } from '../components/button';
import { SegmentedControl } from '../components/segmented-control';
import { Text } from '../components/text';
import { Confetti } from '../motion/confetti';
import { LargeTitleList } from '../navigation/large-title-scroll';
import { BottomSheet } from '../overlays/bottom-sheet';
import { PushBanner } from '../overlays/push-banner';
import { useToast } from '../overlays/toast';
import { type ThemePreference, useTheme } from '../theme/theme-context';
import { KitCapture, KitComponents, KitPatterns } from './kit-components';
import { KitBrand, KitColour, KitGlass, KitIcons, KitTypography } from './kit-foundations';
import { KitCharts, KitMotion } from './kit-motion';
import { KitRow, KitSection } from './kit-section';

const SECTIONS = [
  'brand',
  'colour',
  'typography',
  'glass',
  'components',
  'overlays',
  'patterns',
  'capture',
  'motion',
  'charts',
  'icons',
] as const;
type KitSectionId = (typeof SECTIONS)[number];

/**
 * Every kit component on one screen, in the order of the prototype's "UI kit"
 * tab, with a live theme switch. Mounted at /kit in each app. The language
 * follows the phone; the language switch lives on each app's Account screen.
 */
export function KitScreen() {
  const t = useTranslations();
  const { preference, setPreference } = useTheme();
  const toast = useToast();
  const [sheet, setSheet] = useState(false);
  const [push, setPush] = useState(false);
  const [party, setParty] = useState(0);

  // One list row per section: rows far off screen unmount and stop animating,
  // which keeps the long kit at 60 fps on mid-range Android.
  const sections: Record<KitSectionId, ReactNode> = {
    brand: <KitBrand />,
    colour: <KitColour />,
    typography: <KitTypography />,
    glass: <KitGlass />,
    components: <KitComponents />,
    overlays: (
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
    ),
    patterns: <KitPatterns />,
    capture: <KitCapture />,
    motion: <KitMotion onPlaceOrder={() => setParty((n) => n + 1)} />,
    charts: <KitCharts />,
    icons: <KitIcons />,
  };

  return (
    <View style={styles.root}>
      <LargeTitleList
        title={t('kit.title')}
        data={SECTIONS}
        keyExtractor={(section) => section}
        renderItem={({ item }) => sections[item]}
        header={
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
          </View>
        }
        contentContainerStyle={styles.content}
        initialNumToRender={2}
        maxToRenderPerBatch={1}
        windowSize={3}
        removeClippedSubviews
      />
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
