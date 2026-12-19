import { Icon, PressableScale, Text, useTheme } from '@dhulai/ui';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { RIDER_COLORS } from '@/constants/colors';

/**
 * Tag a new bag at pickup. Printed tag rolls and the barcode scan arrive with
 * the real orders engine (Phase 7); until then "scanning" issues the tag the
 * order will carry, in the same DH-2xxxx form the laundry sees.
 */
export const newBagTag = (orderNumber: string): string => `DH-2${orderNumber.slice(-4)}`;

export interface ProofTilesProps {
  photoUri: string | null;
  onPhoto: () => void;
  tag: string | null;
  onScan: () => void;
}

/** "Photo of bag" and "Tag DH-…" side by side (prototype `r-pickup`). */
export function ProofTiles({ photoUri, onPhoto, tag, onScan }: ProofTilesProps) {
  const t = useTranslations();
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <PressableScale
        onPress={onPhoto}
        accessibilityRole="button"
        accessibilityLabel={t('partner.pickup.photo')}
        style={[styles.tile, { backgroundColor: colors.card }]}
        testID="bag-photo"
      >
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Icon name="camera" size="l" color={colors.ink} />
        )}
        <Text variant="caption" weight={700} style={photoUri ? styles.onPhoto : null}>
          {photoUri ? t('partner.pickup.photoSaved') : t('partner.pickup.photo')}
        </Text>
      </PressableScale>
      <PressableScale
        onPress={onScan}
        accessibilityRole="button"
        accessibilityLabel={tag ? t('partner.pickup.tag', { tag }) : t('partner.pickup.scan')}
        style={[styles.tile, { backgroundColor: tag ? 'rgba(157,184,255,0.22)' : colors.card }]}
        testID="scan-tag"
      >
        <Icon
          name={tag ? 'check' : 'scan'}
          size="l"
          color={tag ? RIDER_COLORS.periwinkle : colors.ink}
        />
        <Text variant="caption" weight={700}>
          {tag ? t('partner.pickup.tag', { tag }) : t('partner.pickup.scan')}
        </Text>
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  tile: {
    flex: 1,
    height: 110,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  onPhoto: {
    color: '#FFFFFF',
    backgroundColor: 'rgba(17,28,68,0.6)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
});
