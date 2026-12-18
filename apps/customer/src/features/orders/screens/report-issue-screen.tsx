import { useOrder, useReportIssue } from '@dhulai/api-client';
import type { IssueType } from '@dhulai/contracts';
import {
  Button,
  Card,
  Chip,
  Icon,
  PressableScale,
  Text,
  TextField,
  useTheme,
  useToast,
} from '@dhulai/ui';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { goBack, Screen } from '@/components/screen';
import { ScreenFooter } from '@/components/screen-footer';
import { Tile } from '@/components/tile';

const TYPES: readonly { type: IssueType; icon: 'box' | 'shield' | 'drop' | 'clock' }[] = [
  { type: 'missing', icon: 'box' },
  { type: 'damaged', icon: 'shield' },
  { type: 'stain', icon: 'drop' },
  { type: 'late', icon: 'clock' },
];
const MAX_PHOTOS = 6;

/**
 * Report an issue (prototype `issue`). Photos are picked on the phone; only
 * their count is sent until signed uploads arrive with the backend (Phase 9).
 */
export function ReportIssueScreen() {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const { id = '' } = useLocalSearchParams<{ id: string }>();
  const order = useOrder(id);
  const report = useReportIssue(id);
  const [type, setType] = useState<IssueType>('damaged');
  const [item, setItem] = useState<string | null>(null);
  const [photos, setPhotos] = useState(0);
  const [details, setDetails] = useState('');

  const items = [...new Set(order.data?.lines.map((l) => l.name) ?? [])];
  const chosenItem = item ?? items[0] ?? '';

  const addPhoto = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: MAX_PHOTOS - photos,
      exif: false,
      quality: 0.7,
    });
    if (!result.canceled) setPhotos((n) => Math.min(MAX_PHOTOS, n + result.assets.length));
  };

  const submit = () =>
    report.mutate(
      { type, item: chosenItem, description: details.trim(), photoCount: photos },
      {
        onSuccess: (ticket) => {
          toast.show(
            t('issue.sent', { ticket: ticket.ticketNumber, hours: ticket.replyWithinHours }),
          );
          goBack();
        },
      },
    );

  return (
    <Screen
      title={t('issue.heading')}
      barTitle={t('issue.title')}
      footer={
        <ScreenFooter>
          <Button
            title={t('issue.submit')}
            fullWidth
            disabled={!chosenItem}
            loading={report.isPending}
            onPress={submit}
          />
        </ScreenFooter>
      }
    >
      {order.data ? (
        <Text variant="caption" tone="muted" style={styles.sub}>
          {t('issue.covered', { order: order.data.number })}
        </Text>
      ) : null}
      <View style={styles.grid} accessibilityRole="radiogroup">
        {TYPES.map((x) => (
          <PressableScale
            key={x.type}
            onPress={() => setType(x.type)}
            accessibilityRole="radio"
            accessibilityState={{ selected: type === x.type }}
            style={styles.cell}
          >
            <Card selected={type === x.type} style={styles.type}>
              <Tile
                icon={x.icon}
                size={40}
                iconSize="s"
                background={colors['tint-1']}
                color={colors.primary}
              />
              <Text weight={700}>{t(`issue.${x.type}`)}</Text>
            </Card>
          </PressableScale>
        ))}
      </View>
      {items.length ? (
        <View style={styles.section}>
          <Text variant="label" style={styles.f15}>
            {t('issue.which')}
          </Text>
          <View style={styles.chips}>
            {items.map((name) => (
              <Chip
                key={name}
                label={name}
                selected={name === chosenItem}
                onPress={() => setItem(name)}
              />
            ))}
          </View>
        </View>
      ) : null}
      <PressableScale
        onPress={() => void addPhoto()}
        accessibilityRole="button"
        style={[styles.photo, { borderColor: 'rgba(49,92,245,0.4)' }]}
      >
        <Icon name="camera" color={colors.primary} />
        <Text weight={700} tone={colors.primary}>
          {photos
            ? `${t('issue.photoAdded')} · ${t('custom.photosAdded', { count: photos })}`
            : t('issue.addPhoto')}
        </Text>
      </PressableScale>
      <TextField
        label={t('issue.more')}
        value={details}
        onChangeText={setDetails}
        placeholder={t('issue.morePlaceholder')}
        maxLength={1000}
        multiline
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  f15: { fontSize: 15 },
  sub: { marginTop: -8 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { width: '48%', flexGrow: 1 },
  type: { alignItems: 'flex-start', gap: 10, padding: 14 },
  section: { gap: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photo: {
    height: 92,
    borderRadius: 24,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
});
