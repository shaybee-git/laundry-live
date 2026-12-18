'use client';

import { useState } from 'react';
import { useTranslations } from 'use-intl';
import { Button } from '../components/button';
import { SegmentedControl } from '../components/segmented-control';
import { Text } from '../components/text';
import { GlassBackdrop } from '../glass/glass-backdrop';
import { Confetti } from '../motion/confetti';
import { FlyToBasketProvider } from '../motion/fly-to-basket';
import { BottomSheet } from '../overlays/bottom-sheet';
import { PushBanner } from '../overlays/push-banner';
import { ToastProvider, useToast } from '../overlays/toast';
import { KitCapture, KitComponents, KitPatterns } from './kit-components';
import { KitBrand, KitColour, KitGlass, KitIcons, KitTypography } from './kit-foundations';
import { KitCharts, KitMotion } from './kit-motion';
import { KitRow, KitSection } from './kit-section';

export type KitThemePreference = 'light' | 'dark' | 'system';

export interface KitPageProps {
  /** The page's Light / Dark / System choice; the app owns where it is kept. */
  theme: KitThemePreference;
  onThemeChange: (theme: KitThemePreference) => void;
}

function KitOverlays({ onSheet, onPush }: { onSheet: () => void; onPush: () => void }) {
  const t = useTranslations();
  const toast = useToast();
  return (
    <KitSection title={t('kit.overlays')} lead={t('kit.overlaysLead')}>
      <KitRow>
        <Button title={t('kit.openSheet')} variant="secondary" small onPress={onSheet} />
        <Button
          title={t('kit.showToast')}
          variant="secondary"
          small
          onPress={() => toast.show(t('kit.toast'))}
        />
        <Button title={t('kit.showPush')} variant="secondary" small onPress={onPush} />
      </KitRow>
    </KitSection>
  );
}

function KitContent({ theme, onThemeChange }: KitPageProps) {
  const t = useTranslations();
  const [sheet, setSheet] = useState(false);
  const [push, setPush] = useState(false);
  const [party, setParty] = useState(0);
  return (
    <>
      <GlassBackdrop />
      <main className="mx-auto max-w-[1120px] px-5 pt-14 pb-32">
        <header className="flex flex-wrap items-end justify-between gap-6 pb-4">
          <Text variant="title" as="h1">
            {t('kit.title')}
          </Text>
          <div className="flex w-full max-w-[360px] flex-col gap-2">
            <Text variant="caption" tone="muted">
              {t('theme.title')}
            </Text>
            <SegmentedControl<KitThemePreference>
              accessibilityLabel={t('theme.title')}
              value={theme}
              onChange={onThemeChange}
              options={[
                { value: 'light', label: t('theme.light') },
                { value: 'dark', label: t('theme.dark') },
                { value: 'system', label: t('theme.system') },
              ]}
            />
          </div>
        </header>
        <div className="grid gap-x-12 lg:grid-cols-2">
          <div className="flex min-w-0 flex-col">
            <KitBrand />
            <KitColour />
            <KitTypography />
            <KitGlass />
            <KitMotion onPlaceOrder={() => setParty((n) => n + 1)} />
          </div>
          <div className="flex min-w-0 flex-col">
            <KitComponents />
            <KitOverlays
              onSheet={() => setSheet(true)}
              onPush={() => {
                setPush(true);
                setTimeout(() => setPush(false), 3500);
              }}
            />
            <KitPatterns />
            <KitCapture />
          </div>
        </div>
        <div className="grid gap-x-12 lg:grid-cols-2">
          <KitCharts />
          <KitIcons />
        </div>
      </main>
      {party > 0 ? (
        <div className="pointer-events-none fixed inset-0 z-50">
          <Confetti playKey={party} />
        </div>
      ) : null}
      <PushBanner
        visible={push}
        onPress={() => setPush(false)}
        title={`${t('common.appName')} · ${t('order.riderNearby', { name: 'Bilal', minutes: 6 })}`}
        body={t('order.onTheWay', { order: 'DH-10482' })}
      />
      <BottomSheet visible={sheet} onClose={() => setSheet(false)} title={t('kit.sheetTitle')}>
        <Text variant="body" tone="muted" as="p">
          {t('kit.sheetBody')}
        </Text>
        <Button title={t('common.close')} fullWidth onPress={() => setSheet(false)} />
      </BottomSheet>
    </>
  );
}

/**
 * Every web kit component on one page, in the order of the prototype's
 * "UI kit" tab, with a live theme switch. Mounted at /kit in apps/web.
 * Needs an IntlProvider (next-intl's or use-intl's) around it.
 */
export function KitPage(props: KitPageProps) {
  return (
    <ToastProvider>
      <FlyToBasketProvider>
        <KitContent {...props} />
      </FlyToBasketProvider>
    </ToastProvider>
  );
}
