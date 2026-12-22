import React, { useMemo, useRef, useState } from 'react';
import {
  Alert,
  Image,
  PanResponder,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as LocalAuthentication from 'expo-local-authentication';
import Svg, { Line, Path } from 'react-native-svg';
import { colors } from '../theme';
import { Icon } from './Icon';
import { Button, ModalSheet, NoticeBox, Pill } from './UI';

export async function verifyBiometricIdentity(): Promise<{ verified: boolean; label: string }> {
  if (Platform.OS === 'web') {
    return { verified: true, label: 'Verified (Web / Demo)' };
  }
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = hasHardware ? await LocalAuthentication.isEnrolledAsync() : false;
    if (!hasHardware || !enrolled) {
      return new Promise((resolve) => {
        Alert.alert(
          'Biometric Unavailable',
          'No fingerprint or face lock is set up on this device. Confirm manual verification?',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve({ verified: false, label: '' }) },
            { text: 'Verify (Demo)', onPress: () => resolve({ verified: true, label: 'Verified (Manual)' }) },
          ],
        );
      });
    }
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Verify identity for gate entry',
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use passcode',
    });
    if (res.success) {
      return { verified: true, label: 'Verified' };
    }
    return { verified: false, label: '' };
  } catch {
    return { verified: false, label: '' };
  }
}

interface CameraCaptureModalProps {
  visible: boolean;
  title: string;
  facing: 'front' | 'back';
  onClose: () => void;
  onCapture: (dataUri: string) => void;
}

export function CameraCaptureModal({
  visible,
  title,
  facing,
  onClose,
  onCapture,
}: CameraCaptureModalProps) {
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);

  const handleCapture = async () => {
    if (!cameraRef.current) return;
    setBusy(true);
    try {
      const pic = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.35,
      });
      if (pic?.base64) {
        onCapture(`data:image/jpeg;base64,${pic.base64}`);
        onClose();
      } else if (pic?.uri) {
        onCapture(pic.uri);
        onClose();
      }
    } catch {
      // ignore failed capture cleanly
    } finally {
      setBusy(false);
    }
  };

  const handleWebFilePick = () => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.setAttribute('capture', facing === 'front' ? 'user' : 'environment');
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onCapture(reader.result);
          onClose();
        }
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  return (
    <ModalSheet visible={visible} title={title} onClose={onClose}>
      {Platform.OS === 'web' ? (
        <View style={{ gap: 12 }}>
          <NoticeBox
            text={
              facing === 'front'
                ? 'Capture a live face photo or choose an image from your device.'
                : 'Capture a vehicle photo (license plate visible) or choose an image from your device.'
            }
          />
          <Button
            title={facing === 'front' ? 'Take / Upload Face Photo' : 'Take / Upload Vehicle Photo'}
            icon="camera"
            fullWidth
            onPress={handleWebFilePick}
          />
          <Button title="Cancel" variant="secondary" fullWidth onPress={onClose} />
        </View>
      ) : !permission?.granted ? (
        <View style={{ gap: 12 }}>
          <NoticeBox text="Camera permission is required to capture face and vehicle photos." />
          <Button title="Allow Camera" icon="camera" fullWidth onPress={() => void requestPermission()} />
          <Button title="Cancel" variant="secondary" fullWidth onPress={onClose} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <View style={styles.cameraBox}>
            <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing} />
          </View>
          <View style={styles.rowBtns}>
            <Button title="Cancel" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button title="Capture Photo" icon="camera" loading={busy} onPress={() => void handleCapture()} style={{ flex: 1 }} />
          </View>
        </View>
      )}
    </ModalSheet>
  );
}

export function serializeSignaturePaths(paths: string[]): string {
  return `sig:v1:${JSON.stringify(paths)}`;
}

export function parseSignaturePaths(value?: string): string[] {
  if (!value || !value.startsWith('sig:v1:')) return [];
  try {
    const parsed = JSON.parse(value.slice('sig:v1:'.length));
    return Array.isArray(parsed) ? parsed.filter((x) => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function SignaturePreview({
  value,
  width = 110,
  height = 42,
}: {
  value: string;
  width?: number;
  height?: number;
}) {
  const paths = useMemo(() => parseSignaturePaths(value), [value]);
  if (!paths.length) return <Text style={styles.placeholder}>—</Text>;
  return (
    <View style={[styles.sigPreviewBox, { width, height }]}>
      <Svg width={width} height={height} viewBox="0 0 300 160">
        {paths.map((d, i) => (
          <Path
            key={`${i}_${d.length}`}
            d={d}
            stroke={colors.navy}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        ))}
      </Svg>
    </View>
  );
}

interface SignaturePadModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (serialized: string) => void;
}

export function SignaturePadModal({ visible, onClose, onSave }: SignaturePadModalProps) {
  const [paths, setPaths] = useState<string[]>([]);
  const [current, setCurrent] = useState<string>('');
  const currentRef = useRef('');

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const x = Math.max(0, Math.min(300, locationX));
          const y = Math.max(0, Math.min(160, locationY));
          const start = `M${x.toFixed(1)},${y.toFixed(1)}`;
          currentRef.current = start;
          setCurrent(start);
        },
        onPanResponderMove: (evt) => {
          const { locationX, locationY } = evt.nativeEvent;
          const x = Math.max(0, Math.min(300, locationX));
          const y = Math.max(0, Math.min(160, locationY));
          currentRef.current = `${currentRef.current} L${x.toFixed(1)},${y.toFixed(1)}`;
          setCurrent(currentRef.current);
        },
        onPanResponderRelease: () => {
          if (currentRef.current) {
            const finalized = currentRef.current;
            setPaths((prev) => [...prev, finalized]);
            currentRef.current = '';
            setCurrent('');
          }
        },
      }),
    [],
  );

  const handleClear = () => {
    currentRef.current = '';
    setCurrent('');
    setPaths([]);
  };

  const handleSave = () => {
    if (!paths.length) return;
    onSave(serializeSignaturePaths(paths));
    handleClear();
    onClose();
  };

  return (
    <ModalSheet visible={visible} title="Digital Signature" onClose={onClose}>
      <Text style={styles.hint}>Sign inside the box below using your finger or mouse.</Text>
      <View style={styles.sigPadWrap} {...panResponder.panHandlers}>
        <Svg width={300} height={160} viewBox="0 0 300 160">
          <Line x1="16" y1="132" x2="284" y2="132" stroke="#d8d4eb" strokeWidth="1.5" strokeDasharray="5,5" />
          {paths.map((d, i) => (
            <Path
              key={`${i}_${d.length}`}
              d={d}
              stroke={colors.navy}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ))}
          {current ? (
            <Path
              d={current}
              stroke={colors.purple}
              strokeWidth={3.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          ) : null}
        </Svg>
      </View>

      <View style={styles.rowBtns}>
        <Button title="Clear" variant="secondary" onPress={handleClear} style={{ flex: 1 }} />
        <Button
          title="Save Signature"
          icon="check"
          disabled={!paths.length}
          onPress={handleSave}
          style={{ flex: 1 }}
        />
      </View>
    </ModalSheet>
  );
}

export function EntryMediaBadges({ details }: { details?: Record<string, string> }) {
  if (!details) return null;
  return (
    <View style={{ gap: 10, marginTop: 8 }}>
      {details.Biometric ? (
        <View style={styles.mediaRow}>
          <Text style={styles.mediaLabel}>Biometric</Text>
          <Pill label={details.Biometric} tone="green" />
        </View>
      ) : null}
      {details['Face Photo'] ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>Face Photo</Text>
          <Image source={{ uri: details['Face Photo'] }} style={styles.largePhoto} resizeMode="cover" />
        </View>
      ) : null}
      {details['Vehicle Photo'] ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>Vehicle Photo</Text>
          <Image source={{ uri: details['Vehicle Photo'] }} style={styles.largePhoto} resizeMode="cover" />
        </View>
      ) : null}
      {details.Signature ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>Signature</Text>
          <SignaturePreview value={details.Signature} width={220} height={88} />
        </View>
      ) : null}
    </View>
  );
}

export function CaptureActionField({
  label,
  value,
  icon,
  onPress,
  isSignature = false,
}: {
  label: string;
  value: string;
  icon: 'camera' | 'edit' | 'shield';
  onPress: () => void;
  isSignature?: boolean;
}) {
  return (
    <View style={styles.captureRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.captureLabel}>{label}</Text>
        {value ? (
          isSignature ? (
            <SignaturePreview value={value} width={118} height={44} />
          ) : value.startsWith('data:') || value.startsWith('file:') ? (
            <Image source={{ uri: value }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <Pill label={value} tone="green" />
          )
        ) : (
          <Text style={styles.placeholder}>Not captured yet</Text>
        )}
      </View>
      <Button
        title={value ? 'Retake' : label === 'Biometric' ? 'Verify' : isSignature ? 'Sign' : 'Camera'}
        icon={icon}
        variant={value ? 'secondary' : 'primary'}
        small
        onPress={onPress}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cameraBox: {
    height: 260,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#111',
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  hint: {
    fontSize: 12.5,
    color: colors.muted,
    marginBottom: 10,
  },
  sigPadWrap: {
    width: 300,
    height: 160,
    alignSelf: 'center',
    borderWidth: 1.5,
    borderColor: colors.lavenderBorder,
    borderRadius: 14,
    backgroundColor: '#fcfbff',
    overflow: 'hidden',
  },
  sigPreviewBox: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: '#fcfbff',
    overflow: 'hidden',
    marginTop: 4,
  },
  placeholder: {
    fontSize: 12,
    color: colors.subtle,
    marginTop: 2,
  },
  mediaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mediaBlock: {
    gap: 6,
  },
  mediaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#615d79',
  },
  largePhoto: {
    width: '100%',
    height: 170,
    borderRadius: 12,
    backgroundColor: '#eee',
  },
  thumb: {
    width: 64,
    height: 44,
    borderRadius: 8,
    marginTop: 4,
    backgroundColor: '#eee',
  },
  captureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    padding: 11,
    marginVertical: 5,
    backgroundColor: '#fcfbff',
  },
  captureLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
  },
});
