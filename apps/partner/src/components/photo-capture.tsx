import { useCreateUpload } from '@dhulai/api-client';
import { UPLOAD_MAX_BYTES, type CreateUpload, type UploadKind } from '@dhulai/contracts';
import { Button, IconButton, ScanFrame, Text, useTheme, useToast } from '@dhulai/ui';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Linking, Modal, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTranslations } from 'use-intl';

export interface CapturedPhoto {
  uri: string;
  uploadId: string;
}

export interface PhotoCaptureProps {
  visible: boolean;
  kind: UploadKind;
  title: string;
  /** Front camera for the selfie, back camera for documents and bags. */
  facing: 'front' | 'back';
  /** Selfie oval or document corners over the preview. */
  frame: 'selfie' | 'document';
  hints?: readonly string[];
  onClose: () => void;
  onCaptured: (photo: CapturedPhoto) => void;
}

type Mime = CreateUpload['contentType'];
const MIMES: readonly Mime[] = ['image/jpeg', 'image/png', 'image/heic', 'image/webp'];
const asMime = (value: string | null | undefined): Mime =>
  MIMES.find((mime) => mime === value) ?? 'image/jpeg';

/** Base64 length → bytes, for the size the upload ticket declares. */
const bytesOf = (base64: string | null | undefined) =>
  base64 ? Math.floor((base64.length * 3) / 4) : 0;

/**
 * Full-screen camera with the capture frame, and a photo-library fallback.
 * The photo stays on the phone; the server issues an upload ticket for it
 * (the bytes go to the signed URL in Phase 8, where the server re-checks them).
 */
export function PhotoCapture({
  visible,
  kind,
  title,
  facing,
  frame,
  hints = [],
  onClose,
  onCaptured,
}: PhotoCaptureProps) {
  const t = useTranslations();
  const toast = useToast();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const createUpload = useCreateUpload();
  const [busy, setBusy] = useState(false);

  const finish = (uri: string, size: number, contentType: Mime) => {
    if (size > UPLOAD_MAX_BYTES) {
      toast.show(t('partner.capture.tooBig'));
      return;
    }
    createUpload.mutate(
      { kind, contentType, size: Math.max(1, size) },
      {
        onSuccess: (ticket) => onCaptured({ uri, uploadId: ticket.uploadId }),
        onError: () => toast.show(t('partner.capture.failed')),
      },
    );
  };

  const shoot = async () => {
    if (!camera.current || busy) return;
    setBusy(true);
    try {
      const photo = await camera.current.takePictureAsync({ quality: 0.6, base64: true });
      finish(photo.uri, bytesOf(photo.base64), 'image/jpeg');
    } catch {
      toast.show(t('partner.capture.failed'));
    } finally {
      setBusy(false);
    }
  };

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.6,
    });
    const asset = result.canceled ? undefined : result.assets[0];
    if (asset) finish(asset.uri, asset.fileSize ?? 1, asMime(asset.mimeType));
  };

  const allow = () => {
    if (permission?.canAskAgain === false) void Linking.openSettings();
    else void requestPermission();
  };

  const granted = permission?.granted === true;
  const working = busy || createUpload.isPending;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose} statusBarTranslucent>
      <View
        style={[styles.root, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 16 }]}
      >
        <View style={styles.header}>
          <IconButton
            icon="x"
            accessibilityLabel={t('common.close')}
            onPress={onClose}
            color="#FFFFFF"
          />
          <Text variant="label" tone="#FFFFFF" style={styles.title}>
            {title}
          </Text>
          <View style={styles.side} />
        </View>
        <View style={styles.preview}>
          {granted ? (
            frame === 'selfie' ? (
              <View style={styles.oval}>
                <CameraView ref={camera} style={StyleSheet.absoluteFill} facing={facing} />
              </View>
            ) : (
              <ScanFrame height={260}>
                <CameraView ref={camera} style={StyleSheet.absoluteFill} facing={facing} />
              </ScanFrame>
            )
          ) : (
            <View style={styles.noCamera}>
              <Text tone="#FFFFFF" align="center">
                {t('partner.capture.cameraOff')}
              </Text>
              <Button title={t('partner.capture.allow')} onPress={allow} />
            </View>
          )}
        </View>
        <View style={styles.hints}>
          {hints.map((hint) => (
            <Text key={hint} variant="caption" tone="#C7D6FF" align="center">
              {hint}
            </Text>
          ))}
        </View>
        <View style={styles.actions}>
          {granted ? (
            <Button
              title={t('partner.capture.take')}
              icon="camera"
              fullWidth
              loading={working}
              onPress={() => void shoot()}
              testID="capture-shoot"
            />
          ) : null}
          <Button
            title={t('partner.capture.choose')}
            variant="secondary"
            fullWidth
            disabled={working}
            onPress={() => void pick()}
            testID="capture-pick"
          />
          {kind === 'bag_photo' ? null : (
            // The verification-team note is about KYC photos, not bag photos.
            <View style={[styles.privacy, { borderColor: colors.rim }]}>
              <Text variant="caption" tone="#9FB0D3" align="center">
                {t('partner.capture.private')}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#070F26', paddingHorizontal: 20, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, textAlign: 'center' },
  side: { width: 44 },
  preview: { flex: 1, justifyContent: 'center' },
  oval: {
    alignSelf: 'center',
    width: 250,
    height: 300,
    borderTopLeftRadius: 125,
    borderTopRightRadius: 125,
    borderBottomLeftRadius: 140,
    borderBottomRightRadius: 140,
    overflow: 'hidden',
    backgroundColor: '#13204A',
    boxShadow: '0 0 0 4px #FFFFFF, 0 0 0 8px rgba(49,92,245,0.35)',
  },
  noCamera: { alignItems: 'center', gap: 16, paddingHorizontal: 12 },
  hints: { gap: 4 },
  actions: { gap: 10 },
  privacy: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
});
