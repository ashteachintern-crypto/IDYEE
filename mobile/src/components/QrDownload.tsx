import React, { useRef } from 'react';
import { Platform, Share, StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { cardShadow, colors } from '../theme';

export type QrModeType = 'app' | 'browser';

export interface QrPosterProps {
  value: string;
  size?: number;
  qrType: QrModeType;
  label?: string;
}

export function QrLabeledFrame({
  value,
  size = 152,
  qrType,
  label,
  containerRef,
}: QrPosterProps & { containerRef?: React.RefObject<any> }) {
  const isApp = qrType === 'app';
  const badgeText = isApp ? 'FOR IDYEE APP' : 'FOR BROWSER';

  return (
    <View style={styles.qrFrame}>
      <View
        ref={containerRef}
        collapsable={false}
        style={styles.qrSvgWrap}
      >
        <QRCode
          value={value || 'idyee://empty'}
          size={size}
          color={colors.ink}
          backgroundColor={colors.surface}
        />
      </View>
      <View
        style={[
          styles.modeBadge,
          { backgroundColor: isApp ? colors.purple : colors.emerald },
        ]}
      >
        <Text style={styles.modeBadgeText}>{badgeText}</Text>
      </View>
      {label ? (
        <Text style={styles.qrLabelText} numberOfLines={1}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export async function downloadQrPosterPng(options: {
  containerRef: React.RefObject<any>;
  value: string;
  title: string;
  subtitle?: string;
  qrType: QrModeType;
}): Promise<boolean> {
  const { containerRef, value, title, subtitle, qrType } = options;
  const isApp = qrType === 'app';
  const modeTitle = isApp ? 'FOR IDYEE APP' : 'FOR BROWSER';
  const modeInstruction = isApp
    ? 'Open the IDYEE App to scan this QR code'
    : 'Scan with any phone camera or web browser';

  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    await Share.share({
      title: `IDYEE ${title} (${modeTitle})`,
      message: `IDYEE QR — ${title}\nType: ${modeTitle}\n${modeInstruction}\nLink: ${value}`,
    });
    return true;
  }

  const hostNode = containerRef.current as unknown as HTMLElement | null;
  const svgEl = hostNode?.querySelector?.('svg') as SVGSVGElement | null;
  if (!svgEl) {
    throw new Error('QR code is still rendering, please try again.');
  }

  const serialized = new XMLSerializer().serializeToString(svgEl);
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new window.Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('Could not render QR image'));
      image.src = svgUrl;
    });

    const W = 800;
    const H = 980;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');

    // Outer background
    ctx.fillStyle = '#f4f2ff';
    ctx.fillRect(0, 0, W, H);

    // Card surface
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 48, 44, W - 96, H - 88, 36);
    ctx.fill();
    ctx.strokeStyle = '#e5e0f8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Purple top header band
    ctx.save();
    drawRoundedRect(ctx, 48, 44, W - 96, 150, 36);
    ctx.clip();
    const grad = ctx.createLinearGradient(48, 44, W - 48, 194);
    grad.addColorStop(0, '#24165f');
    grad.addColorStop(1, '#6c5ce7');
    ctx.fillStyle = grad;
    ctx.fillRect(48, 44, W - 96, 150);
    ctx.restore();
    // Square bottom edge of header band
    ctx.fillStyle = '#6c5ce7';
    ctx.fillRect(48, 156, W - 96, 38);

    // Header brand text
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('IDYEE', W / 2, 118);
    ctx.fillStyle = '#dcd5ff';
    ctx.font = '700 18px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText('SMART CAMPUS ENTRY', W / 2, 154);

    // Title & optional subtitle
    ctx.fillStyle = '#24165f';
    ctx.font = '800 38px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText(title, W / 2, 260);
    if (subtitle) {
      ctx.fillStyle = '#77758d';
      ctx.font = '600 21px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
      ctx.fillText(subtitle, W / 2, 296);
    }

    // Mode pill directly above QR code
    const pillW = 300;
    const pillH = 54;
    const pillX = (W - pillW) / 2;
    const pillY = 326;
    ctx.fillStyle = isApp ? '#6c5ce7' : '#10b981';
    drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 27);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 22px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText(modeTitle, W / 2, pillY + 35);

    // White QR inner frame
    const qrBoxSize = 440;
    const qrBoxX = (W - qrBoxSize) / 2;
    const qrBoxY = 408;
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 24);
    ctx.fill();
    ctx.strokeStyle = isApp ? '#d8d1ff' : '#a7f3d0';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Draw crisp SVG QR inside
    const qrPad = 32;
    ctx.drawImage(img, qrBoxX + qrPad, qrBoxY + qrPad, qrBoxSize - qrPad * 2, qrBoxSize - qrPad * 2);

    // Instruction below QR
    ctx.fillStyle = '#24165f';
    ctx.font = '700 22px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText(modeInstruction, W / 2, 886);

    // Payload hint
    ctx.fillStyle = '#77758d';
    ctx.font = '500 15px ui-monospace, SFMono-Regular, Menlo, monospace';
    const shortVal = value.length > 58 ? `${value.slice(0, 55)}...` : value;
    ctx.fillText(shortVal, W / 2, 916);

    const pngUrl = canvas.toDataURL('image/png');
    const safeName = title.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'IDYEE';
    const fileName = `IDYEE-${safeName}-${isApp ? 'APP' : 'BROWSER'}-QR.png`;

    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export function useQrDownloadRef() {
  return useRef<any>(null);
}

const styles = StyleSheet.create({
  qrFrame: {
    backgroundColor: colors.surface,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    alignSelf: 'center',
    gap: 8,
    ...cardShadow,
  },
  qrSvgWrap: {
    backgroundColor: colors.surface,
    padding: 2,
  },
  modeBadge: {
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  modeBadgeText: {
    color: colors.white,
    fontSize: 10.5,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  qrLabelText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.navy,
    maxWidth: 156,
  },
});
