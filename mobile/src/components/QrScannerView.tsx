import React, { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { CameraView } from 'expo-camera';

interface DetectedBarcodeLike {
  rawValue?: string;
}

interface BarcodeDetectorLike {
  detect(source: HTMLCanvasElement | HTMLVideoElement): Promise<DetectedBarcodeLike[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorLike;
  getSupportedFormats?: () => Promise<readonly string[]>;
}

let cachedDetectorPromise: Promise<BarcodeDetectorLike> | null = null;

async function createWebQrDetector(): Promise<BarcodeDetectorLike> {
  const nativeCtor = (globalThis as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;
  if (nativeCtor) {
    try {
      const supported = await nativeCtor.getSupportedFormats?.();
      if (!supported || supported.includes('qr_code')) {
        return new nativeCtor({ formats: ['qr_code'] });
      }
    } catch {
      // Fall back to the bundled ZXing detector if native format probing fails.
    }
  }
  const { BarcodeDetector } = await import('barcode-detector');
  return new BarcodeDetector({ formats: ['qr_code'] }) as BarcodeDetectorLike;
}

function getWebQrDetector(): Promise<BarcodeDetectorLike> {
  if (!cachedDetectorPromise) {
    cachedDetectorPromise = createWebQrDetector().catch((err) => {
      cachedDetectorPromise = null;
      throw err;
    });
  }
  return cachedDetectorPromise;
}

/** Preloads the web QR detector/WASM module before the user opens the scanner. */
export function warmUpQrScanner(): void {
  if (Platform.OS !== 'web') return;
  void getWebQrDetector().catch(() => {});
}

async function openPreferredCameraStream(): Promise<MediaStream> {
  const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
  if (!mediaDevices?.getUserMedia) {
    throw new Error('Live QR scanner requires HTTPS or localhost in this browser.');
  }
  try {
    return await mediaDevices.getUserMedia({
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1280 },
        height: { ideal: 720 },
      },
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : '';
    if (name === 'OverconstrainedError' || name === 'ConstraintNotSatisfiedError') {
      return mediaDevices.getUserMedia({ audio: false, video: true });
    }
    throw err;
  }
}

function enableContinuousFocus(stream: MediaStream): void {
  const track = stream.getVideoTracks()[0];
  if (!track?.getCapabilities || !track.applyConstraints) return;
  try {
    const caps = track.getCapabilities() as MediaTrackCapabilities & { focusMode?: string[] };
    if (Array.isArray(caps.focusMode) && caps.focusMode.includes('continuous')) {
      void track.applyConstraints({ advanced: [{ focusMode: 'continuous' } as MediaTrackConstraintSet] }).catch(() => {});
    }
  } catch {
    // Ignore unsupported focus constraints.
  }
}

function drawScanFrame(
  video: HTMLVideoElement,
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  centerCropOnly: boolean,
): void {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  if (centerCropOnly) {
    const cropSize = Math.max(1, Math.round(Math.min(vw, vh) * 0.72));
    const sx = Math.max(0, Math.round((vw - cropSize) / 2));
    const sy = Math.max(0, Math.round((vh - cropSize) / 2));
    const target = Math.min(cropSize, 640);
    if (canvas.width !== target || canvas.height !== target) {
      canvas.width = target;
      canvas.height = target;
    }
    ctx.drawImage(video, sx, sy, cropSize, cropSize, 0, 0, target, target);
    return;
  }
  const scale = Math.min(1, 800 / Math.max(vw, vh));
  const w = Math.max(1, Math.round(vw * scale));
  const h = Math.max(1, Math.round(vh * scale));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  ctx.drawImage(video, 0, 0, w, h);
}

function formatCameraError(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Camera permission denied. Please allow camera access to scan QR codes.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No camera was found on this device.';
  }
  return err instanceof Error && err.message ? err.message : 'Camera is not available on this device/browser.';
}

interface QrScannerViewProps {
  active: boolean;
  onScanned: (data: string) => void;
  onError: (message: string) => void;
}

/** Fast single-stream QR scanner for web (cropped center + preloaded detector) and CameraView on native. */
export function QrScannerView({ active, onScanned, onError }: QrScannerViewProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const onScannedRef = useRef(onScanned);
  const onErrorRef = useRef(onError);
  const activeRef = useRef(active);
  const [mirrored, setMirrored] = useState(false);

  onScannedRef.current = onScanned;
  onErrorRef.current = onError;
  activeRef.current = active;

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    let cancelled = false;
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    async function start() {
      try {
        const [detector, mediaStream] = await Promise.all([getWebQrDetector(), openPreferredCameraStream()]);
        if (cancelled) {
          mediaStream.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = mediaStream;
        enableContinuousFocus(mediaStream);
        const settings = mediaStream.getVideoTracks()[0]?.getSettings?.();
        setMirrored(settings?.facingMode === 'user');

        const video = videoRef.current;
        if (!video) return;
        video.srcObject = mediaStream;
        await video.play().catch(() => {});

        let tick = 0;
        const scanNext = async () => {
          if (cancelled) return;
          const el = videoRef.current;
          if (activeRef.current && el && ctx && el.readyState >= el.HAVE_CURRENT_DATA && el.videoWidth > 0 && el.videoHeight > 0) {
            try {
              // Scan a compact 72% center crop first for speed, checking the full frame every 3rd tick.
              drawScanFrame(el, canvas, ctx, tick % 3 !== 2);
              tick += 1;
              const results = await detector.detect(canvas);
              const value = results.find((item) => typeof item.rawValue === 'string' && item.rawValue.trim())?.rawValue;
              if (value && !cancelled && activeRef.current) {
                onScannedRef.current(value);
              }
            } catch {
              // Ignore single-frame decode errors and continue scanning.
            }
          }
          if (!cancelled) {
            timer = setTimeout(() => void scanNext(), 75);
          }
        };
        void scanNext();
      } catch (err) {
        if (!cancelled) {
          onErrorRef.current(formatCameraError(err));
        }
      }
    }

    void start();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, []);

  if (Platform.OS === 'web') {
    return (
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
          transform: mirrored ? 'scaleX(-1)' : undefined,
        }}
      />
    );
  }

  return (
    <CameraView
      style={StyleSheet.absoluteFill}
      facing="back"
      barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
      onBarcodeScanned={active ? ({ data }) => onScanned(data) : undefined}
      onMountError={(event) => onError(event?.message || 'Unable to start camera scanner.')}
    />
  );
}
