import React, { useRef } from 'react';
import { Platform, Share, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import Svg, { Circle, Path, Rect, Text as SvgText } from 'react-native-svg';
import { cardShadow, colors } from '../theme';
import { useApp } from '../context/AppContext';
import { Button, Card, Pill, SectionHeader } from './UI';

export type QrModeType = 'app' | 'browser';
export type QrPosterKind = 'gate' | 'event';

export interface QrPosterProps {
  value: string;
  appValue?: string;
  browserValue?: string;
  size?: number;
  qrType: QrModeType;
  label?: string;
}

function QrModeBannerIcon({ isApp }: { isApp: boolean }) {
  if (isApp) {
    return (
      <View style={styles.bannerIconSlot}>
        <Svg width={22} height={34} viewBox="0 0 40 62">
          <Rect x={1.5} y={1.5} width={37} height={59} rx={8} stroke="#ffffff" strokeWidth={2.8} fill="none" />
          <Rect x={13} y={5} width={14} height={3} rx={1.5} fill="#ffffff" />
          <Rect x={8} y={17} width={24} height={24} rx={5} fill="#ffffff" />
          <Rect x={14} y={53} width={12} height={3} rx={1.5} fill="#ffffff" />
          <SvgText
            x={20}
            y={33}
            fill="#072b59"
            fontSize={13}
            fontWeight="900"
            textAnchor="middle"
          >
            ID
          </SvgText>
        </Svg>
      </View>
    );
  }

  return (
    <View style={styles.lensBadge}>
      <Svg width={32} height={32} viewBox="0 0 56 56">
        <Path
          d="M13 24 L13 17 Q13 13 17 13 L24 13"
          stroke="#4285F4"
          strokeWidth={4.6}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M32 13 L39 13 Q43 13 43 17 L43 24"
          stroke="#FBBC05"
          strokeWidth={4.6}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d="M13 32 L13 39 Q13 43 17 43 L24 43"
          stroke="#EA4335"
          strokeWidth={4.6}
          strokeLinecap="round"
          fill="none"
        />
        <Circle cx={38} cy={38} r={4.2} fill="#34A853" />
        <Circle cx={28} cy={28} r={6.2} fill="#4285F4" />
      </Svg>
    </View>
  );
}

export function QrLabeledFrame({
  value,
  appValue,
  browserValue,
  size = 152,
  qrType,
  containerRef,
}: QrPosterProps & { containerRef?: React.RefObject<any> }) {
  const { t } = useApp();
  const isApp = qrType === 'app';
  const bannerWidth = Math.max(size + 62, 224);

  return (
    <View style={styles.qrFrame}>
      <LinearGradient
        colors={['#072748', '#0d4a96']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.cardBanner, { width: bannerWidth }]}
      >
        <QrModeBannerIcon isApp={isApp} />
        <View style={styles.bannerDivider} />
        <View style={styles.bannerTextCol}>
          <Text style={styles.bannerTopText} numberOfLines={1}>
            {t('Scan through')}
          </Text>
          <Text style={styles.bannerMainText} numberOfLines={1}>
            {t(isApp ? 'IDYEE App' : 'Google Lens')}
          </Text>
        </View>
      </LinearGradient>

      <View
        ref={containerRef}
        collapsable={false}
        style={styles.qrSvgWrap}
      >
        <QRCode
          value={value || 'idyee://empty'}
          size={size}
          color="#061f3f"
          backgroundColor="#ffffff"
        />
        {Platform.OS === 'web' && appValue && browserValue ? (
          <View style={styles.hiddenQrExport} pointerEvents="none">
            <View nativeID="idyee-qr-app">
              <QRCode value={appValue} size={256} color="#061f3f" backgroundColor="#ffffff" />
            </View>
            <View nativeID="idyee-qr-browser">
              <QRCode value={browserValue} size={256} color="#061f3f" backgroundColor="#ffffff" />
            </View>
          </View>
        ) : null}
      </View>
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

function svgToImage(svgEl: SVGSVGElement): Promise<{ image: HTMLImageElement; url: string }> {
  const serialized = new XMLSerializer().serializeToString(svgEl);
  const svgBlob = new Blob([serialized], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not render QR image'));
    };
    image.src = url;
  });
}

function drawHeaderShield(ctx: CanvasRenderingContext2D, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 13);
  ctx.lineTo(cx + 11, cy - 8);
  ctx.lineTo(cx + 11, cy + 1);
  ctx.quadraticCurveTo(cx + 11, cy + 10, cx, cy + 14);
  ctx.quadraticCurveTo(cx - 11, cy + 10, cx - 11, cy + 1);
  ctx.lineTo(cx - 11, cy - 8);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(cx - 4.5, cy + 1);
  ctx.lineTo(cx - 1, cy + 4.5);
  ctx.lineTo(cx + 5.5, cy - 3);
  ctx.stroke();
  ctx.restore();
}

function drawGateIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  // Left & right gate pillars
  ctx.fillStyle = '#082c5c';
  drawRoundedRect(ctx, x + 2, y + 12, 8, 34, 2);
  ctx.fill();
  drawRoundedRect(ctx, x + 46, y + 12, 8, 34, 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + 6, y + 8, 3.5, 0, Math.PI * 2);
  ctx.arc(x + 50, y + 8, 3.5, 0, Math.PI * 2);
  ctx.fill();

  // Arched gate frame & bars
  ctx.strokeStyle = '#082c5c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 44);
  ctx.lineTo(x + 10, y + 19);
  ctx.quadraticCurveTo(x + 28, y + 4, x + 46, y + 19);
  ctx.lineTo(x + 46, y + 44);
  ctx.stroke();

  for (const bx of [17, 23, 28, 33, 39]) {
    ctx.beginPath();
    ctx.moveTo(x + bx, y + 15);
    ctx.lineTo(x + bx, y + 44);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x + 10, y + 31);
  ctx.lineTo(x + 46, y + 31);
  ctx.stroke();

  drawRoundedRect(ctx, x, y + 43, 56, 4.5, 2);
  ctx.fill();

  // Emerald shield badge
  const sx = x + 48;
  const sy = y + 39;
  ctx.fillStyle = '#072748';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 12);
  ctx.lineTo(sx + 12, sy - 7);
  ctx.lineTo(sx + 12, sy + 2);
  ctx.quadraticCurveTo(sx + 12, sy + 11, sx, sy + 15);
  ctx.quadraticCurveTo(sx - 12, sy + 11, sx - 12, sy + 2);
  ctx.lineTo(sx - 12, sy - 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.moveTo(sx, sy - 9);
  ctx.lineTo(sx + 9.5, sy - 5);
  ctx.lineTo(sx + 9.5, sy + 2);
  ctx.quadraticCurveTo(sx + 9.5, sy + 8.5, sx, sy + 12);
  ctx.quadraticCurveTo(sx - 9.5, sy + 8.5, sx - 9.5, sy + 2);
  ctx.lineTo(sx - 9.5, sy - 5);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 4.5, sy + 1.5);
  ctx.lineTo(sx - 1, sy + 5);
  ctx.lineTo(sx + 5, sy - 2);
  ctx.stroke();
  ctx.restore();
}

function drawEventIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#082c5c';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, x + 4, y + 10, 44, 38, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#082c5c';
  drawRoundedRect(ctx, x + 4, y + 10, 44, 13, 6);
  ctx.fill();
  ctx.fillRect(x + 4, y + 17, 44, 6);
  drawRoundedRect(ctx, x + 13, y + 4, 5, 10, 2.5);
  ctx.fill();
  drawRoundedRect(ctx, x + 34, y + 4, 5, 10, 2.5);
  ctx.fill();

  ctx.fillStyle = '#10b981';
  ctx.beginPath();
  ctx.arc(x + 45, y + 42, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 40, y + 42);
  ctx.lineTo(x + 43.5, y + 45.5);
  ctx.lineTo(x + 50, y + 38.5);
  ctx.stroke();
  ctx.restore();
}

function drawPhoneIdIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.8;
  drawRoundedRect(ctx, x, y, 40, 62, 8);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, x + 13, y + 5, 14, 3, 1.5);
  ctx.fill();
  drawRoundedRect(ctx, x + 8, y + 17, 24, 24, 5);
  ctx.fill();
  drawRoundedRect(ctx, x + 14, y + 53, 12, 3, 1.5);
  ctx.fill();

  ctx.fillStyle = '#072b59';
  ctx.font = '900 13px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ID', x + 20, y + 29.5);
  ctx.restore();
}

function drawGoogleLensIcon(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, x, y, 56, 56, 15);
  ctx.fill();

  const cx = x + 28;
  const cy = y + 28;
  const line = 4.6;
  ctx.lineWidth = line;
  ctx.lineCap = 'round';

  // Top-left blue corner
  ctx.strokeStyle = '#4285F4';
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 24);
  ctx.lineTo(x + 13, y + 17);
  ctx.quadraticCurveTo(x + 13, y + 13, x + 17, y + 13);
  ctx.lineTo(x + 24, y + 13);
  ctx.stroke();

  // Top-right yellow corner
  ctx.strokeStyle = '#FBBC05';
  ctx.beginPath();
  ctx.moveTo(x + 32, y + 13);
  ctx.lineTo(x + 39, y + 13);
  ctx.quadraticCurveTo(x + 43, y + 13, x + 43, y + 17);
  ctx.lineTo(x + 43, y + 24);
  ctx.stroke();

  // Bottom-left red corner
  ctx.strokeStyle = '#EA4335';
  ctx.beginPath();
  ctx.moveTo(x + 13, y + 32);
  ctx.lineTo(x + 13, y + 39);
  ctx.quadraticCurveTo(x + 13, y + 43, x + 17, y + 43);
  ctx.lineTo(x + 24, y + 43);
  ctx.stroke();

  // Bottom-right green dot
  ctx.fillStyle = '#34A853';
  ctx.beginPath();
  ctx.arc(x + 38, y + 38, 4.2, 0, Math.PI * 2);
  ctx.fill();

  // Center blue lens dot
  ctx.fillStyle = '#4285F4';
  ctx.beginPath();
  ctx.arc(cx, cy, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawQrCard(
  ctx: CanvasRenderingContext2D,
  options: {
    x: number;
    y: number;
    w: number;
    h: number;
    headingTop: string;
    headingMain: string;
    icon: 'app' | 'lens';
    qrImage: HTMLImageElement;
  },
) {
  const { x, y, w, h, headingTop, headingMain, icon, qrImage } = options;
  ctx.save();
  ctx.shadowColor = 'rgba(10, 37, 64, 0.12)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#d3e2f3';
  ctx.lineWidth = 2;
  drawRoundedRect(ctx, x, y, w, h, 28);
  ctx.stroke();

  // Pill banner at top of QR card
  const pillX = x + 22;
  const pillY = y + 22;
  const pillW = w - 44;
  const pillH = 104;
  const pillGrad = ctx.createLinearGradient(pillX, pillY, pillX + pillW, pillY + pillH);
  pillGrad.addColorStop(0, '#072748');
  pillGrad.addColorStop(1, '#0d4a96');
  ctx.fillStyle = pillGrad;
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 20);
  ctx.fill();

  if (icon === 'app') {
    drawPhoneIdIcon(ctx, pillX + 36, pillY + 21);
  } else {
    drawGoogleLensIcon(ctx, pillX + 28, pillY + 24);
  }

  // Vertical divider inside pill
  const divX = pillX + 106;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(divX, pillY + 22);
  ctx.lineTo(divX, pillY + pillH - 22);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.font = '500 22px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(headingTop, divX + 24, pillY + 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 32px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
  ctx.fillText(headingMain, divX + 24, pillY + 79);

  // Inner QR box
  const qrBoxSize = 336;
  const qrBoxX = x + (w - qrBoxSize) / 2;
  const qrBoxY = pillY + pillH + 22;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 20);
  ctx.fill();
  ctx.strokeStyle = '#dce7f4';
  ctx.lineWidth = 2;
  ctx.stroke();

  const qrPad = 24;
  ctx.drawImage(qrImage, qrBoxX + qrPad, qrBoxY + qrPad, qrBoxSize - qrPad * 2, qrBoxSize - qrPad * 2);
  ctx.restore();
}

export async function downloadQrPosterPng(options: {
  containerRef: React.RefObject<any>;
  value: string;
  appValue?: string;
  browserValue?: string;
  title: string;
  subtitle?: string;
  qrType: QrModeType;
  kind?: QrPosterKind;
}): Promise<boolean> {
  const { containerRef, value, appValue, browserValue, title, subtitle, kind = 'gate' } = options;

  if (Platform.OS !== 'web' || typeof document === 'undefined') {
    const appLink = appValue ?? value;
    const browserLink = browserValue ?? value;
    await Share.share({
      title: `IDYEE ${title} QR`,
      message: `IDYEE QR — ${title}\nIDYEE App: ${appLink}\nGoogle Lens / Browser: ${browserLink}`,
    });
    return true;
  }

  const hostNode = containerRef.current as unknown as HTMLElement | null;
  const appSvg =
    (hostNode?.querySelector?.('[id="idyee-qr-app"] svg') as SVGSVGElement | null)
    ?? (hostNode?.querySelector?.('svg') as SVGSVGElement | null);
  const browserSvg =
    (hostNode?.querySelector?.('[id="idyee-qr-browser"] svg') as SVGSVGElement | null)
    ?? appSvg;

  if (!appSvg || !browserSvg) {
    throw new Error('QR code is still rendering, please try again.');
  }

  const rendered = await Promise.all([svgToImage(appSvg), svgToImage(browserSvg)]);
  const [appAsset, browserAsset] = rendered;

  try {
    const W = 1400;
    const H = 1000;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas not supported');

    // Soft sky background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#eef5fe');
    bgGrad.addColorStop(0.5, '#f6f9fe');
    bgGrad.addColorStop(1, '#e8f1fc');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Top curved layered waves
    ctx.fillStyle = '#cde1f8';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 134);
    ctx.quadraticCurveTo(W * 0.72, 162, W * 0.5, 114);
    ctx.quadraticCurveTo(W * 0.28, 72, 0, 134);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#97bce8';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 118);
    ctx.quadraticCurveTo(W * 0.74, 146, W * 0.5, 102);
    ctx.quadraticCurveTo(W * 0.26, 62, 0, 118);
    ctx.closePath();
    ctx.fill();

    const headerGrad = ctx.createLinearGradient(0, 0, W, 110);
    headerGrad.addColorStop(0, '#062042');
    headerGrad.addColorStop(1, '#0b3c75');
    ctx.fillStyle = headerGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 108);
    ctx.quadraticCurveTo(W * 0.75, 128, W * 0.5, 92);
    ctx.quadraticCurveTo(W * 0.25, 58, 0, 108);
    ctx.closePath();
    ctx.fill();

    // Top-left brand lockup inside header
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 56, 20, 52, 52, 12);
    ctx.fill();
    ctx.fillStyle = '#072748';
    ctx.font = '900 22px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ID', 82, 47);
    ctx.textBaseline = 'alphabetic';

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(126, 24);
    ctx.lineTo(126, 70);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = '800 31px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText('IDYEE', 144, 46);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = '700 13px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillText('S M A R T   E N T R Y', 144, 67);

    // Top-right tagline inside header
    const tagline = 'Secure  •  Simple  •  Smart';
    ctx.font = '600 22px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'right';
    const tagWidth = ctx.measureText(tagline).width;
    drawHeaderShield(ctx, W - 56 - tagWidth - 22, 46);
    ctx.fillText(tagline, W - 56, 53);

    // Centered Gate / Event Title & Subtitle
    let titleFontSize = 54;
    ctx.font = `800 ${titleFontSize}px system-ui, -apple-system, Segoe UI, Arial, sans-serif`;
    while (titleFontSize > 32 && ctx.measureText(title).width > 900) {
      titleFontSize -= 2;
      ctx.font = `800 ${titleFontSize}px system-ui, -apple-system, Segoe UI, Arial, sans-serif`;
    }
    ctx.fillStyle = '#082447';
    const titleWidth = ctx.measureText(title).width;
    const iconWidth = 58;
    const titleGap = 18;
    const groupStart = (W - (iconWidth + titleGap + titleWidth)) / 2;
    if (kind === 'event') {
      drawEventIcon(ctx, groupStart, 146);
    } else {
      drawGateIcon(ctx, groupStart, 146);
    }
    ctx.textAlign = 'left';
    ctx.fillText(title, groupStart + iconWidth + titleGap, 192);

    const subText = subtitle?.trim() || (kind === 'event' ? 'Event Entry QR' : 'Gate Entry QR');
    ctx.font = '600 26px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.fillStyle = '#4e627a';
    ctx.textAlign = 'center';
    const subWidth = ctx.measureText(subText).width;
    ctx.fillText(subText, W / 2, 240);

    const lineLen = 120;
    const lineGap = 24;
    const leftLineEnd = W / 2 - subWidth / 2 - lineGap;
    const rightLineStart = W / 2 + subWidth / 2 + lineGap;
    if (leftLineEnd > 140) {
      const leftGrad = ctx.createLinearGradient(leftLineEnd - lineLen, 0, leftLineEnd, 0);
      leftGrad.addColorStop(0, 'rgba(154, 178, 207, 0)');
      leftGrad.addColorStop(1, 'rgba(154, 178, 207, 0.9)');
      ctx.strokeStyle = leftGrad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(leftLineEnd - lineLen, 232);
      ctx.lineTo(leftLineEnd, 232);
      ctx.stroke();

      const rightGrad = ctx.createLinearGradient(rightLineStart, 0, rightLineStart + lineLen, 0);
      rightGrad.addColorStop(0, 'rgba(154, 178, 207, 0.9)');
      rightGrad.addColorStop(1, 'rgba(154, 178, 207, 0)');
      ctx.strokeStyle = rightGrad;
      ctx.beginPath();
      ctx.moveTo(rightLineStart, 232);
      ctx.lineTo(rightLineStart + lineLen, 232);
      ctx.stroke();
    }

    // Two side-by-side QR cards (IDYEE App + Google Lens)
    const cardW = 500;
    const cardH = 506;
    const cardGap = 44;
    const leftCardX = (W - (cardW * 2 + cardGap)) / 2;
    const cardY = 274;

    drawQrCard(ctx, {
      x: leftCardX,
      y: cardY,
      w: cardW,
      h: cardH,
      headingTop: 'Scan through',
      headingMain: 'IDYEE App',
      icon: 'app',
      qrImage: appAsset.image,
    });

    drawQrCard(ctx, {
      x: leftCardX + cardW + cardGap,
      y: cardY,
      w: cardW,
      h: cardH,
      headingTop: 'Scan through',
      headingMain: 'Google Lens',
      icon: 'lens',
      qrImage: browserAsset.image,
    });

    // Bottom info banner pill
    const infoW = cardW * 2 + cardGap;
    const infoH = 66;
    const infoX = leftCardX;
    const infoY = 810;
    ctx.fillStyle = '#e5effb';
    drawRoundedRect(ctx, infoX, infoY, infoW, infoH, 33);
    ctx.fill();
    ctx.strokeStyle = '#c4d8ef';
    ctx.lineWidth = 2;
    ctx.stroke();

    const infoCopy = kind === 'event'
      ? 'Two ways to scan this QR code for event entry'
      : 'Two ways to scan this QR code for gate entry';
    ctx.font = '600 25px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    const copyW = ctx.measureText(infoCopy).width;
    const infoGroupW = 36 + 18 + 20 + copyW;
    const infoStartX = W / 2 - infoGroupW / 2;

    // Circle i badge
    ctx.fillStyle = '#082f62';
    ctx.beginPath();
    ctx.arc(infoStartX + 18, infoY + infoH / 2, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 21px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('i', infoStartX + 18, infoY + infoH / 2 + 1);
    ctx.textBaseline = 'alphabetic';

    // Divider
    ctx.strokeStyle = '#9bb3d2';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(infoStartX + 52, infoY + 18);
    ctx.lineTo(infoStartX + 52, infoY + infoH - 18);
    ctx.stroke();

    ctx.fillStyle = '#0a2540';
    ctx.font = '600 25px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(infoCopy, infoStartX + 70, infoY + 41);

    // Bottom curved layered waves + footer bar
    ctx.fillStyle = '#cde1f8';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 912);
    ctx.quadraticCurveTo(W * 0.25, 956, W * 0.5, 932);
    ctx.quadraticCurveTo(W * 0.75, 910, W, 912);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#8eb6e8';
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 924);
    ctx.quadraticCurveTo(W * 0.25, 962, W * 0.5, 940);
    ctx.quadraticCurveTo(W * 0.75, 920, W, 924);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    const footGrad = ctx.createLinearGradient(0, 930, W, H);
    footGrad.addColorStop(0, '#062042');
    footGrad.addColorStop(1, '#0b3c75');
    ctx.fillStyle = footGrad;
    ctx.beginPath();
    ctx.moveTo(0, H);
    ctx.lineTo(0, 936);
    ctx.quadraticCurveTo(W * 0.28, 956, W * 0.5, 946);
    ctx.quadraticCurveTo(W * 0.72, 938, W, 936);
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Footer text with flanking lines
    const footLabel = 'IDYEE  •  SMART ENTRY';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px system-ui, -apple-system, Segoe UI, Arial, sans-serif';
    ctx.textAlign = 'center';
    const footW = ctx.measureText(footLabel).width;
    ctx.fillText(footLabel, W / 2, 976);

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(W / 2 - footW / 2 - 26 - 160, 970);
    ctx.lineTo(W / 2 - footW / 2 - 26, 970);
    ctx.moveTo(W / 2 + footW / 2 + 26, 970);
    ctx.lineTo(W / 2 + footW / 2 + 26 + 160, 970);
    ctx.stroke();

    const pngUrl = canvas.toDataURL('image/png');
    const safeName = title.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'IDYEE';
    const fileName = `IDYEE-${safeName}-QR.png`;

    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  } finally {
    URL.revokeObjectURL(appAsset.url);
    URL.revokeObjectURL(browserAsset.url);
  }
}

export function useQrDownloadRef() {
  return useRef<any>(null);
}

interface QrShowcaseCardProps {
  eyebrow: string;
  title: string;
  statusLabel?: string;
  statusTone?: 'green' | 'purple' | 'amber' | 'rose' | 'gray';
  containerRef: React.RefObject<any>;
  value: string;
  appValue?: string;
  browserValue?: string;
  qrType: QrModeType;
  label?: string;
  size?: number;
  wide?: boolean;
  compact?: boolean;
  onDownload: () => void;
  onSwitch: () => void;
  onShare: () => void;
  style?: StyleProp<ViewStyle>;
}

/** Shared QR showcase card with uniform ice-blue framing and Download / Switch / Share controls. */
export function QrShowcaseCard({
  eyebrow,
  title,
  statusLabel = '● Active',
  statusTone = 'green',
  containerRef,
  value,
  appValue,
  browserValue,
  qrType,
  label,
  size = 168,
  wide = false,
  compact = false,
  onDownload,
  onSwitch,
  onShare,
  style,
}: QrShowcaseCardProps) {
  const { t } = useApp();
  return (
    <Card style={[styles.showcaseCard, style]}>
      <SectionHeader
        eyebrow={t(eyebrow)}
        title={t(title)}
        right={statusLabel ? <Pill label={t(statusLabel)} tone={statusTone} /> : undefined}
      />
      <View style={[styles.showcaseBox, wide && compact && styles.showcaseBoxCompact, !wide && styles.showcaseBoxMobile]}>
        <QrLabeledFrame
          containerRef={containerRef}
          value={value}
          appValue={appValue}
          browserValue={browserValue}
          size={size}
          qrType={qrType}
          label={label}
        />
        {wide ? <View style={[styles.showcaseDivider, compact && styles.showcaseDividerCompact]} /> : null}
        <View style={[styles.actionPanel, wide && compact && styles.actionPanelCompact, !wide && styles.actionPanelMobile]}>
          <Button
            title={t('Download QR')}
            icon="download"
            small={compact}
            fullWidth
            onPress={onDownload}
            style={[styles.primaryBtn, compact && styles.primaryBtnCompact]}
          />
          <View style={styles.secondaryRow}>
            <Button
              title={t('Switch QR')}
              icon="refresh"
              variant="ghost"
              small
              onPress={onSwitch}
              style={[styles.secondaryBtn, compact && styles.secondaryBtnCompact]}
            />
            <Button
              title={t('Share QR')}
              icon="share"
              variant="secondary"
              small
              onPress={onShare}
              style={[styles.secondaryBtn, compact && styles.secondaryBtnCompact]}
            />
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  showcaseCard: {
    borderColor: '#dce7f5',
  },
  showcaseBox: {
    backgroundColor: '#f4f8fe',
    borderWidth: 1,
    borderColor: '#dce7f5',
    borderRadius: 18,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
  showcaseBoxMobile: {
    flexDirection: 'column',
    padding: 16,
    gap: 16,
  },
  showcaseBoxCompact: {
    padding: 14,
    gap: 18,
  },
  showcaseDivider: {
    width: 1,
    height: 210,
    backgroundColor: '#d7e4f4',
  },
  showcaseDividerCompact: {
    height: 176,
  },
  actionPanel: {
    width: 260,
    gap: 10,
  },
  actionPanelCompact: {
    width: 192,
    gap: 8,
  },
  actionPanelMobile: {
    width: '100%',
    maxWidth: 300,
  },
  primaryBtn: {
    borderRadius: 13,
    minHeight: 46,
  },
  primaryBtnCompact: {
    borderRadius: 11,
    minHeight: 38,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 10,
  },
  secondaryBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
  },
  secondaryBtnCompact: {
    minHeight: 34,
    borderRadius: 10,
  },
  qrFrame: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#d3e2f3',
    alignItems: 'center',
    alignSelf: 'center',
    gap: 12,
    ...cardShadow,
  },
  cardBanner: {
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  bannerIconSlot: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lensBadge: {
    width: 32,
    height: 32,
    borderRadius: 9,
    backgroundColor: '#ffffff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerDivider: {
    width: 1.5,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
  },
  bannerTextCol: {
    flex: 1,
  },
  bannerTopText: {
    color: 'rgba(255, 255, 255, 0.92)',
    fontSize: 11.5,
    fontWeight: '500',
    lineHeight: 15,
  },
  bannerMainText: {
    color: '#ffffff',
    fontSize: 16.5,
    fontWeight: '800',
    lineHeight: 20,
  },
  qrSvgWrap: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#dce7f4',
    padding: 11,
    position: 'relative',
  },
  hiddenQrExport: {
    position: 'absolute',
    width: 0,
    height: 0,
    overflow: 'hidden',
    opacity: 0,
  },
});
