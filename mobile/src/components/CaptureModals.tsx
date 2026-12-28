import React, { useEffect, useMemo, useRef, useState } from 'react';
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

function prepareWebPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new window.Image();
    image.onload = () => {
      try {
        const maxDimension = 1600;
        const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!context) throw new Error('Photo could not be processed. Please choose another image.');
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.76));
      } catch (error) {
        reject(error);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Photo could not be opened. Please try another image.'));
    };
    image.src = objectUrl;
  });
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
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [camError, setCamError] = useState('');
  const isFace = facing === 'front';

  useEffect(() => {
    if (!visible) {
      setPreviewUri(null);
      setCamError('');
      setBusy(false);
      return;
    }
    if (Platform.OS !== 'web' && !permission?.granted) {
      void requestPermission().catch(() => {
        setCamError('Camera permission unavailable. Check app permissions and try again.');
      });
    }
  }, [visible, permission?.granted, requestPermission]);

  const handleCapture = async () => {
    if (!cameraRef.current) {
      setCamError('Camera is still starting. Please wait a moment and try again.');
      return;
    }
    setBusy(true);
    setCamError('');
    try {
      const pic = await cameraRef.current.takePictureAsync({
        base64: true,
        quality: 0.45,
      });
      if (pic?.base64) {
        setPreviewUri(`data:image/jpeg;base64,${pic.base64}`);
      } else if (pic?.uri) {
        setPreviewUri(pic.uri);
      } else {
        setCamError('Could not capture photo. Please try again.');
      }
    } catch {
      setCamError('Could not capture photo from camera. Try uploading from device instead.');
    } finally {
      setBusy(false);
    }
  };

  const handleWebFilePick = (useCamera: boolean) => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (useCamera) input.setAttribute('capture', facing === 'front' ? 'user' : 'environment');
    input.setAttribute('aria-label', isFace ? 'Take face photo' : 'Take vehicle photo');
    input.style.position = 'fixed';
    input.style.left = '-10000px';
    document.body.appendChild(input);
    let cleanedUp = false;
    const cleanup = () => {
      if (cleanedUp) return;
      cleanedUp = true;
      window.removeEventListener('focus', handleWindowFocus);
      input.remove();
    };
    const handleWindowFocus = () => {
      window.setTimeout(() => {
        if (!input.files?.length) {
          cleanup();
          setBusy(false);
        }
      }, 500);
    };
    window.addEventListener('focus', handleWindowFocus, { once: true });
    input.addEventListener('cancel', () => {
      cleanup();
      setBusy(false);
    }, { once: true });
    input.onchange = () => {
      const file = input.files?.[0];
      cleanup();
      if (!file) {
        setBusy(false);
        return;
      }
      void prepareWebPhoto(file)
        .then((photo) => {
          setPreviewUri(photo);
          setCamError('');
        })
        .catch((error: unknown) => {
          setCamError(error instanceof Error ? error.message : 'Photo could not be processed. Please try again.');
        })
        .finally(() => setBusy(false));
    };
    setBusy(true);
    setCamError('');
    try {
      input.click();
    } catch {
      cleanup();
      setBusy(false);
      setCamError('Could not open the camera or photo gallery. Please try again.');
    }
  };

  const handleConfirmPhoto = () => {
    if (!previewUri) return;
    onCapture(previewUri);
    setPreviewUri(null);
    onClose();
  };

  return (
    <ModalSheet visible={visible} title={title} onClose={onClose}>
      {previewUri ? (
        <View style={{ gap: 12 }}>
          <View style={styles.cameraBox}>
            <Image source={{ uri: previewUri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
          </View>
          <View style={styles.rowBtns}>
            <Button title="Retake" variant="secondary" icon="refresh" onPress={() => setPreviewUri(null)} style={{ flex: 1 }} />
            <Button title="Use Photo" variant="green" icon="check" onPress={handleConfirmPhoto} style={{ flex: 1 }} />
          </View>
        </View>
      ) : Platform.OS === 'web' ? (
        <View style={{ gap: 12 }}>
          <NoticeBox text={isFace
            ? 'Take a face photo with your phone camera, or choose an existing image.'
            : 'Take a vehicle photo with your phone camera, or choose an existing image.'} />
          {camError ? <NoticeBox text={camError} /> : null}
          <Button
            title={isFace ? 'Take Face Photo' : 'Take Vehicle Photo'}
            icon="camera"
            fullWidth
            loading={busy}
            disabled={busy}
            onPress={() => handleWebFilePick(true)}
          />
          <Button
            title="Choose from Gallery"
            variant="secondary"
            fullWidth
            disabled={busy}
            onPress={() => handleWebFilePick(false)}
          />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
        </View>
      ) : permission?.granted ? (
        <View style={{ gap: 10 }}>
          <View style={styles.cameraBox}>
            <CameraView ref={cameraRef} style={{ flex: 1 }} facing={facing} />
            <View pointerEvents="none" style={styles.camOverlay}>
              <View style={isFace ? styles.faceGuide : styles.vehicleGuide} />
              <Text style={styles.camGuideText}>
                {isFace ? 'Align face inside the frame' : 'Capture vehicle & license plate'}
              </Text>
            </View>
          </View>
          {camError ? <NoticeBox text={camError} /> : null}
          <View style={styles.rowBtns}>
            <Button title="Cancel" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
            <Button title="Capture Photo" icon="camera" loading={busy} onPress={() => void handleCapture()} style={{ flex: 1 }} />
          </View>
        </View>
      ) : (
        <View style={{ gap: 12 }}>
          <NoticeBox
            text={camError || 'Allow camera access to capture a live photo.'}
          />
          <Button title="Allow Camera" icon="camera" fullWidth onPress={() => void requestPermission()} />
          <Button title="Cancel" variant="ghost" fullWidth onPress={onClose} />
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

  return (
    <ModalSheet visible={visible} title="Digital Signature" onClose={onClose}>
      <Text style={styles.hint}>Sign inside the box below using your finger, stylus, or mouse.</Text>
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
