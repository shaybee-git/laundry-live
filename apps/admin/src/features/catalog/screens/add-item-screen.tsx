import { useAddCatalogItem, useCreateUpload } from '@dhulai/api-client';
import { CATALOG_ICONS, CreateCatalogItem, type ItemCategory, ServiceKey } from '@dhulai/contracts';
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
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';

type CatalogIcon = (typeof CATALOG_ICONS)[number];
type Hours = '24' | '48' | '72';
const MIMES = ['image/jpeg', 'image/png', 'image/heic', 'image/webp'] as const;

/** Add catalog item (prototype `a-additem`): saved items show in the customer app at once. */
export function AddItemScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const add = useAddCatalogItem();
  const upload = useCreateUpload();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ItemCategory>('men');
  const [icon, setIcon] = useState<CatalogIcon>('shirt');
  const [photo, setPhoto] = useState<{ uri: string; uploadId: string } | null>(null);
  const [prices, setPrices] = useState<Record<ServiceKey, string>>({
    laundry: '',
    dry_cleaning: '',
    ironing: '',
  });
  const [hours, setHours] = useState<Hours>('48');
  const [visible, setVisible] = useState(true);
  const [error, setError] = useState<string | undefined>();

  const pickPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (!asset) return;
    const contentType = MIMES.find((m) => m === asset.mimeType) ?? 'image/jpeg';
    upload.mutate(
      { kind: 'catalog_photo', contentType, size: Math.max(1, asset.fileSize ?? 1) },
      {
        onSuccess: (ticket) => setPhoto({ uri: asset.uri, uploadId: ticket.uploadId }),
        onError: () => toast.show(t('admin.addItem.photoFailed')),
      },
    );
  };

  const save = () => {
    const offered = Object.fromEntries(
      ServiceKey.options
        .map((key) => [key, Number(prices[key] || 0) * 100] as const)
        .filter(([, paisa]) => paisa > 0),
    );
    const parsed = CreateCatalogItem.safeParse({
      name: name.trim(),
      category,
      icon,
      photoUploadId: photo?.uploadId ?? null,
      prices: offered,
      turnaroundHours: Number(hours),
      visible,
    });
    if (!parsed.success) {
      setError(
        name.trim().length < 2 ? t('admin.addItem.errorName') : t('admin.addItem.errorPrice'),
      );
      return;
    }
    setError(undefined);
    add.mutate(parsed.data, {
      onSuccess: (item) => {
        toast.show(t('admin.addItem.saved', { name: item.name }));
        router.back();
      },
      onError: () => toast.show(t('app.errorBody')),
    });
  };

  return (
    <Screen
      title={t('admin.addItem.title')}
      barTitle={t('admin.addItem.bar')}
      footer={
        <ScreenFooter>
          <Button
            title={t('admin.addItem.save')}
            icon="check"
            fullWidth
            loading={add.isPending}
            onPress={save}
            testID="save-item"
          />
        </ScreenFooter>
      }
    >
      <TextField
        label={t('admin.addItem.name')}
        value={name}
        onChangeText={setName}
        placeholder={t('admin.addItem.namePlaceholder')}
        maxLength={80}
        error={error}
        testID="item-name"
      />
      <View style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.addItem.category')}
        </Text>
        <SegmentedControl<ItemCategory>
          accessibilityLabel={t('admin.addItem.category')}
          value={category}
          onChange={setCategory}
          options={(['men', 'women', 'household'] as const).map((c) => ({
            value: c,
            label: t(`admin.addItem.cat.${c}`),
          }))}
        />
      </View>
      <View style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.addItem.icon')}
        </Text>
        <View style={styles.icons}>
          {CATALOG_ICONS.map((name) => {
            const on = icon === name && !photo;
            return (
              <PressableScale
                key={name}
                onPress={() => {
                  setIcon(name);
                  setPhoto(null);
                }}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                accessibilityLabel={name}
                style={[
                  styles.icon,
                  {
                    backgroundColor: colors.card,
                    borderColor: on ? colors.primary : colors.rim,
                    borderWidth: on ? 2 : 1,
                  },
                ]}
              >
                <Icon name={name} color={colors.primary} />
              </PressableScale>
            );
          })}
          <PressableScale
            onPress={() => void pickPhoto()}
            accessibilityRole="button"
            accessibilityLabel={t('admin.addItem.photo')}
            style={[styles.icon, styles.photo, { borderColor: 'rgba(49,92,245,0.45)' }]}
          >
            {photo ? (
              <Image
                source={{ uri: photo.uri }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
            ) : (
              <Icon name="camera" size="s" color={colors.primary} />
            )}
          </PressableScale>
        </View>
      </View>
      <View style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.addItem.prices')}
        </Text>
        <View style={styles.prices}>
          {ServiceKey.options.map((key) => (
            <View key={key} style={styles.flex}>
              <TextField
                label={t(`admin.service.${key}`)}
                prefix="Rs"
                value={prices[key]}
                onChangeText={(text) =>
                  setPrices((p) => ({ ...p, [key]: text.replace(/\D/g, '') }))
                }
                keyboardType="number-pad"
                maxLength={6}
                testID={`price-${key}`}
              />
            </View>
          ))}
        </View>
      </View>
      <View style={styles.gap8}>
        <Text variant="label" weight={700} style={styles.h3}>
          {t('admin.addItem.turnaround')}
        </Text>
        <SegmentedControl<Hours>
          accessibilityLabel={t('admin.addItem.turnaround')}
          value={hours}
          onChange={setHours}
          options={(['24', '48', '72'] as const).map((h) => ({
            value: h,
            label: t('admin.addItem.hours', { count: Number(h) }),
          }))}
        />
      </View>
      <Card style={styles.row}>
        <View style={styles.flex}>
          <Text weight={700}>{t('admin.addItem.visible')}</Text>
          <Text variant="caption" tone="muted">
            {t('admin.addItem.visibleBody')}
          </Text>
        </View>
        <Toggle
          value={visible}
          onChange={setVisible}
          accessibilityLabel={t('admin.addItem.visible')}
        />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap8: { gap: 8 },
  h3: { fontSize: 15 },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photo: { borderWidth: 1.5, borderStyle: 'dashed' },
  prices: { flexDirection: 'row', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  flex: { flex: 1 },
});
