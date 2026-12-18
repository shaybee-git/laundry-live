import { useAddCustomPiece, useCatalog, useCustomRange } from '@dhulai/api-client';
import type { Fabric, ServiceKey } from '@dhulai/contracts';
import {
  Button,
  Card,
  Chip,
  Icon,
  PressableScale,
  QuantityStepper,
  SegmentedControl,
  Text,
  TextField,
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
import { ROUTES } from '@/constants/routes';
import { useFormat } from '@/lib/format';

const FABRICS: readonly Fabric[] = ['cotton', 'silk', 'zari', 'wool', 'leather', 'other'];
const MAX_PHOTOS = 6;

/**
 * Custom piece (prototype `custom`): describe a garment that isn't listed and
 * the team quotes it. Photos stay on the phone until signed uploads (Phase 9).
 */
export function CustomPieceScreen() {
  const t = useTranslations();
  const f = useFormat();
  const toast = useToast();
  const { colors } = useTheme();
  const catalog = useCatalog();
  const add = useAddCustomPiece();
  const [name, setName] = useState('');
  const [service, setService] = useState<ServiceKey>('dry_cleaning');
  const [fabric, setFabric] = useState<Fabric>('silk');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [photos, setPhotos] = useState<string[]>([]);
  const [error, setError] = useState<string | undefined>();
  const range = useCustomRange(service);

  const pickPhotos = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS,
      exif: false,
      quality: 0.7,
    });
    if (!result.canceled) setPhotos(result.assets.slice(0, MAX_PHOTOS).map((a) => a.uri));
  };

  const submit = () => {
    if (name.trim().length < 2) {
      setError(t('custom.nameNeeded'));
      return;
    }
    add.mutate(
      {
        name: name.trim(),
        service,
        fabric,
        quantity,
        notes: notes.trim(),
        photoCount: photos.length,
      },
      {
        onSuccess: () => {
          toast.show(t('custom.added'));
          router.replace(ROUTES.basket);
        },
      },
    );
  };

  return (
    <Screen
      title={t('custom.heading')}
      barTitle={t('custom.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('custom.add')}
            fullWidth
            loading={add.isPending}
            onPress={submit}
            testID="add-custom"
          />
        </ScreenFooter>
      }
    >
      <Text tone="muted" style={styles.sub}>
        {t('custom.body')}
      </Text>
      <TextField
        label={t('custom.what')}
        icon="sparkle"
        value={name}
        onChangeText={(v) => {
          setName(v);
          setError(undefined);
        }}
        placeholder={t('custom.whatPlaceholder')}
        maxLength={80}
        error={error}
      />
      <View style={styles.section}>
        <Text variant="label" style={styles.f15}>
          {t('custom.service')}
        </Text>
        <SegmentedControl<ServiceKey>
          accessibilityLabel={t('custom.service')}
          value={service}
          onChange={setService}
          options={(catalog.data?.services ?? []).map((s) => ({ value: s.key, label: s.name }))}
        />
      </View>
      <View style={styles.section}>
        <Text variant="label" style={styles.f15}>
          {t('custom.fabric')}
        </Text>
        <View style={styles.chips}>
          {FABRICS.map((x) => (
            <Chip
              key={x}
              label={t(`custom.${x}`)}
              selected={x === fabric}
              onPress={() => setFabric(x)}
            />
          ))}
        </View>
      </View>
      <View style={styles.row}>
        <PressableScale
          onPress={() => void pickPhotos()}
          accessibilityRole="button"
          accessibilityLabel={t('custom.addPhotos')}
          style={[styles.photo, { borderColor: 'rgba(49,92,245,0.4)' }]}
        >
          {photos[0] ? (
            <>
              <Image
                source={{ uri: photos[0] }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
              />
              <View style={styles.photoCount}>
                <Text variant="caption" weight={700} tone="#FFFFFF">
                  {t('custom.photosAdded', { count: photos.length })}
                </Text>
              </View>
            </>
          ) : (
            <>
              <Icon name="camera" color={colors.primary} />
              <Text variant="caption" weight={700} tone={colors.primary}>
                {t('custom.addPhotos')}
              </Text>
            </>
          )}
        </PressableScale>
        <Card style={styles.qty}>
          <Text variant="caption" tone="muted">
            {t('custom.quantity')}
          </Text>
          <QuantityStepper
            itemName={name || t('custom.title')}
            count={quantity}
            max={20}
            onChange={(n) => setQuantity(Math.max(1, n))}
          />
        </Card>
      </View>
      <TextField
        label={t('custom.details')}
        value={notes}
        onChangeText={setNotes}
        maxLength={500}
      />
      <View style={[styles.typical, { backgroundColor: colors['tint-1'] }]}>
        <Icon name="tag" color={colors.primary} />
        <View style={styles.flex}>
          <Text weight={700}>
            {t('custom.typical', {
              range: range.data ? `${f.money(range.data.min)} – ${f.money(range.data.max)}` : '…',
            })}
          </Text>
          <Text variant="caption" tone="muted">
            {t('custom.quoteNote')}
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  f15: { fontSize: 15 },
  sub: { marginTop: -8 },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', gap: 12 },
  photo: {
    flex: 1,
    height: 104,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    overflow: 'hidden',
  },
  photoCount: {
    position: 'absolute',
    bottom: 8,
    alignSelf: 'center',
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: 'rgba(15,26,61,0.7)',
  },
  qty: { width: 140, alignItems: 'center', gap: 8, padding: 14 },
  typical: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 24, padding: 16 },
});
