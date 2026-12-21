import { type ReactNode } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { useTranslations } from 'use-intl';
import { Icon } from '../icons/icon';
import { CnicCard } from '../illustrations/cnic-card';
import { FILL } from '../lib/styles';
import { tapHaptic } from '../motion/haptics';
import { useTheme } from '../theme/theme-context';
import { Card } from './card';
import { Text } from './text';

/**
 * Capture UI for rider registration (prototype `r-reg`). These are the frames
 * and tiles only: the camera preview and picker are wired in Phase 4, which
 * passes the preview as `children` or the taken photo as `uri`.
 */

export interface SelfieFrameProps {
  /** Taken photo. */
  uri?: string;
  /** Live camera preview. */
  children?: ReactNode;
  onPress?: () => void;
}

/** Arched selfie frame, 250 × 300, white ring and a soft blue halo. */
export function SelfieFrame({ uri, children, onPress }: SelfieFrameProps) {
  const t = useTranslations();
  return (
    <Pressable
      onPress={() => {
        tapHaptic();
        onPress?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={uri ? t('upload.retake') : t('upload.tapSelfie')}
      accessibilityHint={t('upload.selfieHint')}
      style={styles.selfie}
    >
      {uri ? (
        <Image source={{ uri }} style={FILL} accessibilityIgnoresInvertColors />
      ) : (
        (children ?? (
          <View style={[FILL, styles.center]}>
            <Icon name="user" size={120} color="rgba(157,184,255,0.55)" />
          </View>
        ))
      )}
      {uri ? null : (
        <Text variant="label" tone="#FFFFFF" align="center" style={styles.selfieLabel}>
          {t('upload.tapSelfie')}
        </Text>
      )}
    </Pressable>
  );
}

export interface CnicUploadProps {
  side: 'front' | 'back';
  /** Photo of the card once taken. */
  uri?: string;
  onPress?: () => void;
}

/** Tile that shows the CNIC side to photograph, then the photo with a check. */
export function CnicUpload({ side, uri, onPress }: CnicUploadProps) {
  const t = useTranslations();
  const { colors } = useTheme();
  const name = side === 'front' ? t('upload.cnicFront') : t('upload.cnicBack');
  const status = uri ? t('upload.added', { side: name }) : t('upload.add', { side: name });
  return (
    <Pressable
      onPress={() => {
        tapHaptic();
        onPress?.();
      }}
      accessibilityRole="button"
      accessibilityLabel={status}
      accessibilityHint={t('upload.cnicHint')}
      style={styles.tilePress}
    >
      <Card style={styles.tile}>
        {uri ? (
          <Image source={{ uri }} style={styles.photo} accessibilityIgnoresInvertColors />
        ) : (
          <CnicCard side={side} width={136} />
        )}
        <View style={styles.status}>
          <Icon
            name={uri ? 'check' : 'camera'}
            size="s"
            color={uri ? colors['success-fg'] : colors.ink}
          />
          <Text variant="caption" weight={700}>
            {status}
          </Text>
        </View>
      </Card>
    </Pressable>
  );
}

/** Corner marks over a camera preview, for documents or the snap-to-quote scan (prototype `.vf`). */
export function ScanFrame({ children, height = 360 }: { children?: ReactNode; height?: number }) {
  return (
    <View style={[styles.scan, { height }]}>
      {children}
      {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
        <View key={corner} pointerEvents="none" style={[styles.corner, CORNERS[corner]]} />
      ))}
    </View>
  );
}

const CORNER = 40;
const CORNERS = {
  tl: { top: 14, left: 14, borderRightWidth: 0, borderBottomWidth: 0 },
  tr: { top: 14, right: 14, borderLeftWidth: 0, borderBottomWidth: 0 },
  bl: { bottom: 14, left: 14, borderRightWidth: 0, borderTopWidth: 0 },
  br: { bottom: 14, right: 14, borderLeftWidth: 0, borderTopWidth: 0 },
} as const;

const styles = StyleSheet.create({
  selfie: {
    alignSelf: 'center',
    width: 250,
    height: 300,
    borderTopLeftRadius: 125,
    borderTopRightRadius: 125,
    borderBottomLeftRadius: 140,
    borderBottomRightRadius: 140,
    overflow: 'hidden',
    backgroundColor: '#13204A',
    boxShadow: '0 0 0 4px #FFFFFF, 0 0 0 8px rgba(49,92,245,0.35), 0 10px 30px rgba(23,37,84,0.1)',
  },
  center: { alignItems: 'center', justifyContent: 'center' },
  selfieLabel: { position: 'absolute', left: 0, right: 0, bottom: 22, fontSize: 14 },
  tilePress: { flex: 1 },
  tile: { alignItems: 'center', gap: 8, padding: 12 },
  photo: { width: 136, height: 86, borderRadius: 10 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  scan: {
    borderRadius: 36,
    overflow: 'hidden',
    backgroundImage: 'radial-gradient(circle at 50% 40%, #2B4AA8, #0B1533)',
  },
  corner: {
    position: 'absolute',
    width: CORNER,
    height: CORNER,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: 6,
  },
});
