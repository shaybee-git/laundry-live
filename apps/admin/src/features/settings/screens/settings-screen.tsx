import { useAdminSettings, useSaveSettings } from '@dhulai/api-client';
import { type AdminSettings, UpdateSettings } from '@dhulai/contracts';
import { Button, Card, Text, TextField, useTheme, useToast } from '@dhulai/ui';
import { useState } from 'react';
import { StyleSheet } from 'react-native';
import { useTranslations } from 'use-intl';
import { ErrorBlock, LoadingBlocks } from '@/components/query-state';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';

type Key = keyof AdminSettings;
/** Money fields are entered in rupees and stored in paisa. */
const MONEY: readonly Key[] = ['freeDeliveryFrom', 'deliveryFee', 'expressFee', 'cancellationFee'];
const FIELDS: readonly Key[] = [...MONEY, 'commissionPercent', 'damageClaimHours'];

const toText = (settings: AdminSettings) =>
  Object.fromEntries(
    FIELDS.map((key) => [
      key,
      String(MONEY.includes(key) ? Math.round(settings[key] / 100) : settings[key]),
    ]),
  ) as Record<Key, string>;

function SettingsForm({ settings }: { settings: AdminSettings }) {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const save = useSaveSettings();
  const [values, setValues] = useState(() => toText(settings));
  const [error, setError] = useState(false);

  const submit = () => {
    const body = Object.fromEntries(
      FIELDS.map((key) => [key, Number(values[key] || 0) * (MONEY.includes(key) ? 100 : 1)]),
    );
    const parsed = UpdateSettings.safeParse(body);
    if (!parsed.success) {
      setError(true);
      return;
    }
    setError(false);
    save.mutate(parsed.data, {
      onSuccess: () => toast.show(t('admin.settings.saved')),
      onError: () => toast.show(t('app.errorBody')),
    });
  };

  return (
    <Screen
      title={t('admin.settings.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('admin.settings.save')}
            icon="check"
            fullWidth
            loading={save.isPending}
            onPress={submit}
            testID="save-settings"
          />
        </ScreenFooter>
      }
    >
      <Text tone="muted">{t('admin.settings.body')}</Text>
      <Card style={styles.card}>
        {FIELDS.map((key) => (
          <TextField
            key={key}
            label={t(`admin.settings.field.${key}`)}
            prefix={MONEY.includes(key) ? 'Rs' : undefined}
            value={values[key]}
            onChangeText={(text) => setValues((v) => ({ ...v, [key]: text.replace(/\D/g, '') }))}
            keyboardType="number-pad"
            maxLength={7}
            testID={`setting-${key}`}
          />
        ))}
      </Card>
      {error ? (
        <Text variant="caption" weight={600} tone={colors['danger-fg']}>
          {t('admin.settings.invalid')}
        </Text>
      ) : null}
    </Screen>
  );
}

/** Pricing and policy settings, changed only by admins with the settings permission. */
export function SettingsScreen() {
  const t = useTranslations();
  const settings = useAdminSettings();
  if (settings.data) return <SettingsForm settings={settings.data} />;
  return (
    <Screen title={t('admin.settings.title')}>
      {settings.isError ? (
        <ErrorBlock onRetry={() => void settings.refetch()} />
      ) : (
        <LoadingBlocks rows={4} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ card: { gap: 12 } });
