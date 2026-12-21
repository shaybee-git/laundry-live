import { useCareProfile, useSaveCareProfile } from '@dhulai/api-client';
import type { CareProfile } from '@dhulai/contracts';
import {
  Button,
  Card,
  Icon,
  PressableScale,
  SegmentedControl,
  Text,
  TextField,
  Toggle,
  useTheme,
  useToast,
} from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { LoadingBlocks } from '@/components/query-state';
import { goBack, Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';

const DETERGENTS = ['regular', 'sensitive', 'eco'] as const;
const STARCH = ['none', 'light', 'medium', 'firm'] as const;

/** Care profile (prototype `care`): saved preferences applied to every order. */
export function CareProfileScreen() {
  const care = useCareProfile();
  if (!care.data) return <CareShell />;
  return <CareForm initial={care.data} />;
}

function CareShell() {
  const t = useTranslations();
  return (
    <Screen title={t('care.heading')} barTitle={t('care.title')}>
      <LoadingBlocks rows={4} />
    </Screen>
  );
}

function CareForm({ initial }: { initial: CareProfile }) {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const save = useSaveCareProfile();
  const [care, setCare] = useState<CareProfile>(initial);
  const set = <K extends keyof CareProfile>(key: K, value: CareProfile[K]) =>
    setCare((c) => ({ ...c, [key]: value }));

  return (
    <Screen
      title={t('care.heading')}
      barTitle={t('care.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('care.save')}
            fullWidth
            loading={save.isPending}
            onPress={() =>
              save.mutate(
                { ...care, notes: care.notes.trim() },
                {
                  onSuccess: () => {
                    toast.show(t('care.saved'));
                    goBack();
                  },
                },
              )
            }
          />
        </ScreenFooter>
      }
    >
      <Text tone="muted" style={styles.sub}>
        {t('care.body')}
      </Text>
      <View style={styles.section}>
        <Text variant="label" style={styles.f15}>
          {t('care.detergent')}
        </Text>
        <SegmentedControl
          accessibilityLabel={t('care.detergent')}
          value={care.detergent}
          onChange={(v) => set('detergent', v)}
          options={DETERGENTS.map((d) => ({ value: d, label: t(`care.${d}`) }))}
        />
      </View>
      <View style={styles.section}>
        <Text variant="label" style={styles.f15}>
          {t('care.shirts')}
        </Text>
        <View style={styles.choices} accessibilityRole="radiogroup">
          {(
            [
              { value: 'folded', icon: 'box' },
              { value: 'hangers', icon: 'hanger' },
            ] as const
          ).map((o) => (
            <PressableScale
              key={o.value}
              onPress={() => set('shirts', o.value)}
              accessibilityRole="radio"
              accessibilityState={{ selected: care.shirts === o.value }}
              style={styles.flex}
            >
              <Card selected={care.shirts === o.value} style={styles.choice}>
                <Tile icon={o.icon} background={colors['tint-1']} color={colors.primary} />
                <Text weight={700}>{t(`care.${o.value}`)}</Text>
              </Card>
            </PressableScale>
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text variant="label" style={styles.f15}>
          {t('care.starch')}
        </Text>
        <SegmentedControl
          accessibilityLabel={t('care.starch')}
          value={care.starch}
          onChange={(v) => set('starch', v)}
          options={STARCH.map((s) => ({ value: s, label: t(`care.${s}`) }))}
        />
      </View>
      <Card style={styles.row}>
        <Icon name="drop" color={colors.primary} />
        <View style={styles.flex}>
          <Text weight={700}>{t('care.fragranceFree')}</Text>
          <Text variant="caption" tone="muted">
            {t('care.fragranceBody')}
          </Text>
        </View>
        <Toggle
          accessibilityLabel={t('care.fragranceFree')}
          value={care.fragranceFree}
          onChange={(v) => set('fragranceFree', v)}
        />
      </Card>
      <TextField
        label={t('care.notes')}
        value={care.notes}
        onChangeText={(v) => set('notes', v)}
        maxLength={300}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  sub: { marginTop: -8 },
  section: { gap: 8 },
  choices: { flexDirection: 'row', gap: 8 },
  choice: { alignItems: 'flex-start', gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
