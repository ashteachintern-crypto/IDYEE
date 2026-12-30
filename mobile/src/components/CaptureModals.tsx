import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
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
import { useApp } from '../context/AppContext';
import { Button, ModalSheet, NoticeBox, Pill } from './UI';

async function verifyWebBiometric(): Promise<{ verified: boolean; label: string }> {
  try {
    const win = typeof window !== 'undefined' ? (window as unknown as {
      PublicKeyCredential?: {
        isUserVerifyingPlatformAuthenticatorAvailable?: () => Promise<boolean>;
      };
      isSecureContext?: boolean;
    }) : null;
    const nav = typeof navigator !== 'undefined' ? navigator : null;
    const available =
      Boolean(win?.isSecureContext) &&
      Boolean(win?.PublicKeyCredential) &&
      Boolean(nav?.credentials?.create) &&
      (await win!.PublicKeyCredential!.isUserVerifyingPlatformAuthenticatorAvailable?.().catch(() => false));

    if (!available) {
      return { verified: true, label: 'Verified (Device N/A)' };
    }

    const challenge = new Uint8Array(32);
    const userId = new Uint8Array(16);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(challenge);
      crypto.getRandomValues(userId);
    }

    const cred = await navigator.credentials.create({
      publicKey: {
        challenge,
        rp: { name: 'IDYEE Gate Entry' },
        user: {
          id: userId,
          name: `visitor-${Date.now()}@idyee.app`,
          displayName: 'IDYEE Gate Visitor',
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },
          { type: 'public-key', alg: -257 },
        ],
        authenticatorSelection: {
          authenticatorAttachment: 'platform',
          userVerification: 'required',
        },
        timeout: 60000,
        attestation: 'none',
      },
    });

    if (cred) {
      return { verified: true, label: 'Fingerprint Verified' };
    }
    return { verified: false, label: '' };
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'NotAllowedError' || name === 'AbortError') {
      return { verified: false, label: '' };
    }
    return { verified: true, label: 'Verified (Web / Manual)' };
  }
}

export async function verifyBiometricIdentity(): Promise<{ verified: boolean; label: string }> {
  if (Platform.OS === 'web') {
    return verifyWebBiometric();
  }
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const enrolled = hasHardware ? await LocalAuthentication.isEnrolledAsync() : false;
    if (!hasHardware || !enrolled) {
      return new Promise((resolve) => {
        Alert.alert(
          'Biometric Unavailable',
          'No fingerprint is set up on this device. Confirm manual verification?',
          [
            { text: 'Cancel', style: 'cancel', onPress: () => resolve({ verified: false, label: '' }) },
            { text: 'Verify (Manual)', onPress: () => resolve({ verified: true, label: 'Verified (Manual)' }) },
          ],
        );
      });
    }
    const res = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Verify fingerprint for gate entry',
      cancelLabel: 'Cancel',
      fallbackLabel: 'Use passcode',
    });
    if (res.success) {
      return { verified: true, label: 'Fingerprint Verified' };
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

/** Modal that opens the live in-app camera view directly for Face or Vehicle photo capture. */
export function CameraCaptureModal({
  visible,
  title,
  facing,
  onClose,
  onCapture,
}: CameraCaptureModalProps) {
  const { t } = useApp();
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const [requestingPermission, setRequestingPermission] = useState(false);
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [camError, setCamError] = useState('');
  const isFace = facing === 'front';

  const requestCameraAccess = useCallback(async () => {
    setRequestingPermission(true);
    setCamError('');
    try {
      const res = await requestPermission();
      if (!res?.granted) {
        setCamError(
          Platform.OS === 'web'
            ? t('Camera access was denied or unavailable. Browsers require HTTPS or localhost for live camera.')
            : t('Camera permission denied. Please allow camera access to capture a photo.'),
        );
      }
    } catch {
      setCamError(t('Camera permission unavailable. Check device/browser permissions and try again.'));
    } finally {
      setRequestingPermission(false);
    }
  }, [requestPermission, t]);

  useEffect(() => {
    if (!visible) {
      setPreviewUri(null);
      setCamError('');
      setBusy(false);
      setRequestingPermission(false);
      return;
    }
    if (!permission?.granted) {
      void requestCameraAccess();
    }
  }, [visible, permission?.granted, requestCameraAccess]);

  const handleCapture = async () => {
    if (!cameraRef.current) {
      setCamError(t('Camera is still starting. Please wait a moment and try again.'));
      return;
    }
    setBusy(true);
    setCamError('');
    try {
      const pic = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.45,
        ...(Platform.OS === 'web' ? { imageType: 'jpg' as const, isImageMirror: isFace } : {}),
      });
      const raw = pic?.base64 || pic?.uri;
      if (raw) {
        setPreviewUri(
          raw.startsWith('data:') || raw.startsWith('file:') || raw.startsWith('http') || raw.startsWith('blob:')
            ? raw
            : `data:image/jpeg;base64,${raw}`,
        );
      } else {
        setCamError(t('Could not capture photo. Please try again.'));
      }
    } catch (err) {
      const code = err && typeof err === 'object' && 'code' in err ? String((err as { code?: unknown }).code) : '';
      setCamError(
        code === 'ERR_CAMERA_NOT_READY'
          ? t('Camera is still starting. Please wait a moment and try again.')
          : t('Could not capture photo from camera. Please try again.'),
      );
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmPhoto = () => {
    if (!previewUri) return;
    onCapture(previewUri);
    setPreviewUri(null);
    onClose();
  };

  return (
    <ModalSheet visible={visible} title={t(title)} onClose={onClose}>
      {previewUri ? (
        <View style={{ gap: 12 }}>
          <View style={styles.cameraBox}>
            <Image source={{ uri: previewUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          </View>
          <View style={styles.rowBtns}>
            <Button title={t('Retake')} variant="secondary" icon="refresh" onPress={() => setPreviewUri(null)} style={{ flex: 1 }} />
            <Button title={t('Use Photo')} variant="green" icon="check" onPress={handleConfirmPhoto} style={{ flex: 1 }} />
          </View>
        </View>
      ) : visible && permission?.granted ? (
        <View style={{ gap: 10 }}>
          <View style={styles.cameraBox}>
            <CameraView
              key={facing}
              ref={cameraRef}
              style={{ flex: 1 }}
              facing={facing}
              onMountError={(event) => {
                setCamError(event?.message || t('Unable to start camera preview.'));
              }}
            />
            <View pointerEvents="none" style={styles.camOverlay}>
              <View style={isFace ? styles.faceGuide : styles.vehicleGuide} />
              <Text style={styles.camGuideText}>
                {isFace ? t('Align face inside the frame') : t('Capture vehicle & license plate')}
              </Text>
            </View>
          </View>
          {camError ? <NoticeBox text={camError} /> : null}
          <View style={styles.rowBtns}>
            <Button title={t('Cancel')} variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button title={t('Capture Photo')} icon="camera" loading={busy} onPress={() => void handleCapture()} style={{ flex: 1 }} />
          </View>
        </View>
      ) : requestingPermission ? (
        <View style={{ gap: 12 }}>
          <View style={[styles.cameraBox, { alignItems: 'center', justifyContent: 'center', gap: 10 }]}>
            <ActivityIndicator size="large" color={colors.white} />
            <Text style={styles.camGuideText}>{t('Opening camera...')}</Text>
          </View>
          <Button title={t('Cancel')} variant="ghost" fullWidth onPress={onClose} />
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <NoticeBox
            text={camError || t('Allow camera access to capture a live photo.')}
          />
          <Button title={t('Allow Camera')} icon="camera" fullWidth onPress={() => void requestCameraAccess()} />
          <Button title={t('Cancel')} variant="ghost" fullWidth onPress={onClose} />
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
  const drawingRef = useRef(false);
  const webBoxRef = useRef<HTMLDivElement | null>(null);

  const mapPoint = (clientX: number, clientY: number) => {
    const el = webBoxRef.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(1, rect.width)) * 300;
    const y = ((clientY - rect.top) / Math.max(1, rect.height)) * 160;
    return {
      x: Math.max(0, Math.min(300, x)),
      y: Math.max(0, Math.min(160, y)),
    };
  };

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
    drawingRef.current = false;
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

  const finishWebStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentRef.current) {
      const finalized = currentRef.current;
      setPaths((prev) => [...prev, finalized]);
      currentRef.current = '';
      setCurrent('');
    }
  };

  const { t } = useApp();

  return (
    <ModalSheet visible={visible} title={t('Digital Signature')} onClose={onClose}>
      <Text style={styles.hint}>{t('Sign inside the box below using your finger, stylus, or mouse.')}</Text>
      {Platform.OS === 'web' ? (
        <div
          ref={webBoxRef}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture?.(e.pointerId);
            drawingRef.current = true;
            const { x, y } = mapPoint(e.clientX, e.clientY);
            const start = `M${x.toFixed(1)},${y.toFixed(1)}`;
            currentRef.current = start;
            setCurrent(start);
          }}
          onPointerMove={(e) => {
            if (!drawingRef.current) return;
            e.preventDefault();
            const { x, y } = mapPoint(e.clientX, e.clientY);
            currentRef.current = `${currentRef.current} L${x.toFixed(1)},${y.toFixed(1)}`;
            setCurrent(currentRef.current);
          }}
          onPointerUp={finishWebStroke}
          onPointerCancel={finishWebStroke}
          style={{
            width: '100%',
            maxWidth: 340,
            height: 170,
            margin: '0 auto',
            border: `1.5px solid ${colors.lavenderBorder}`,
            borderRadius: 14,
            backgroundColor: '#f7fafe',
            overflow: 'hidden',
            touchAction: 'none',
            cursor: 'crosshair',
            userSelect: 'none',
          }}
        >
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 300 160"
            preserveAspectRatio="none"
            style={{ display: 'block', pointerEvents: 'none' }}
          >
            <line x1="16" y1="132" x2="284" y2="132" stroke="#d8d4eb" strokeWidth="1.5" strokeDasharray="5,5" />
            {paths.map((d, i) => (
              <path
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
              <path
                d={current}
                stroke={colors.purple}
                strokeWidth={3.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            ) : null}
          </svg>
        </div>
      ) : (
        <View style={styles.sigPadWrap} {...panResponder.panHandlers}>
          <Svg width="100%" height={160} viewBox="0 0 300 160">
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
      )}

      <View style={styles.rowBtns}>
        <Button title={t('Clear')} variant="secondary" onPress={handleClear} style={{ flex: 1 }} />
        <Button
          title={t('Save Signature')}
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
  const { t } = useApp();
  if (!details) return null;
  return (
    <View style={{ gap: 10, marginTop: 8 }}>
      {details.Biometric ? (
        <View style={styles.mediaRow}>
          <Text style={styles.mediaLabel}>{t('Biometric')}</Text>
          <Pill label={t(details.Biometric)} tone="green" />
        </View>
      ) : null}
      {details['Face Photo'] ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>{t('Face Photo')}</Text>
          <Image source={{ uri: details['Face Photo'] }} style={styles.largePhoto} resizeMode="cover" />
        </View>
      ) : null}
      {details['Vehicle Photo'] ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>{t('Vehicle Photo')}</Text>
          <Image source={{ uri: details['Vehicle Photo'] }} style={styles.largePhoto} resizeMode="cover" />
        </View>
      ) : null}
      {details.Signature ? (
        <View style={styles.mediaBlock}>
          <Text style={styles.mediaLabel}>{t('Signature')}</Text>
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
  const { t } = useApp();
  return (
    <View style={styles.captureRow}>
      <View style={{ flex: 1 }}>
        <Text style={styles.captureLabel}>{t(label)}</Text>
        {value ? (
          isSignature ? (
            <SignaturePreview value={value} width={118} height={44} />
          ) : value.startsWith('data:') || value.startsWith('file:') ? (
            <Image source={{ uri: value }} style={styles.thumb} resizeMode="cover" />
          ) : (
            <Pill label={t(value)} tone="green" />
          )
        ) : (
          <Text style={styles.placeholder}>{t('Not captured yet')}</Text>
        )}
      </View>
      <Button
        title={t(value ? 'Retake' : label === 'Biometric' ? 'Verify' : isSignature ? 'Sign' : 'Camera')}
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
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#111',
    position: 'relative',
  },
  camOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  faceGuide: {
    width: 150,
    height: 190,
    borderRadius: 999,
    borderWidth: 2.5,
    borderColor: '#5da0e5',
    backgroundColor: 'rgba(108, 74, 240, 0.06)',
  },
  vehicleGuide: {
    width: 240,
    height: 150,
    borderRadius: 14,
    borderWidth: 2.5,
    borderColor: '#6ee7b7',
    backgroundColor: 'rgba(16, 185, 129, 0.06)',
  },
  camGuideText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(17, 17, 27, 0.62)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  hint: {
    fontSize: 12.5,
    color: colors.muted,
    marginBottom: 10,
  },
  sigPadWrap: {
    width: '100%',
    maxWidth: 340,
    height: 160,
    alignSelf: 'center',
    borderWidth: 1.5,
    borderColor: colors.lavenderBorder,
    borderRadius: 14,
    backgroundColor: '#f7fafe',
    overflow: 'hidden',
  },
  sigPreviewBox: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 8,
    backgroundColor: '#f7fafe',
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
    backgroundColor: '#f7fafe',
  },
  captureLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
  },
});
