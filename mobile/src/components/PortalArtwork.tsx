import React, { useId } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Line, Path, Polygon, Rect } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { cardShadow, colors } from '../theme';
import { Icon, type IconName } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';

interface PortalPageShellProps {
  children: React.ReactNode;
  onSecurityPress?: () => void;
  topLeftSlot?: React.ReactNode;
  centerDesktopContent?: boolean;
}

function GateTopBarLogo() {
  return (
    <Svg width={36} height={32} viewBox="0 0 40 34">
      {/* Stepped outer piers & doorway portal */}
      <Rect x="3" y="8" width="5" height="22" rx="1" fill="none" stroke="#ffffff" strokeWidth="1.9" />
      <Rect x="2" y="5.5" width="7" height="2.5" rx="1" fill="#ffffff" />
      <Rect x="32" y="8" width="5" height="22" rx="1" fill="none" stroke="#ffffff" strokeWidth="1.9" />
      <Rect x="31" y="5.5" width="7" height="2.5" rx="1" fill="#ffffff" />
      <Line x1="8" y1="6.8" x2="32" y2="6.8" stroke="#ffffff" strokeWidth="1.9" />
      <Path d="M10 30 V13.5 Q20 7.5 30 13.5 V30" fill="none" stroke="#ffffff" strokeWidth="1.9" />
      <Line x1="20" y1="10.5" x2="20" y2="30" stroke="#ffffff" strokeWidth="1.8" />
      <Line x1="15" y1="12" x2="15" y2="30" stroke="#ffffff" strokeWidth="1.4" />
      <Line x1="25" y1="12" x2="25" y2="30" stroke="#ffffff" strokeWidth="1.4" />
      <Line x1="10" y1="21" x2="30" y2="21" stroke="#ffffff" strokeWidth="1.5" />
    </Svg>
  );
}

/** Shared shell: preserves classic mobile sky/hills layout while rendering crisp white-mist desktop framing. */
export function PortalPageShell({
  children,
  onSecurityPress,
  topLeftSlot,
  centerDesktopContent = false,
}: PortalPageShellProps) {
  const { width } = useWindowDimensions();
  const isDesktop = width >= 760;
  const { t } = useApp();

  const gradientColors: readonly [string, string, string] = isDesktop
    ? ['#ffffff', '#fdfeff', '#eef4fc']
    : ['#eaf2fd', '#f4f8fe', '#e4eefb'];

  return (
    <LinearGradient
      colors={gradientColors}
      locations={isDesktop ? [0, 0.62, 1] : undefined}
      style={styles.root}
    >
      <View style={[styles.topBar, isDesktop ? styles.topBarDesktop : null]}>
        {isDesktop ? (
          <View style={styles.topBrand}>
            <GateTopBarLogo />
            <Text style={styles.brandNameDesktop}>IDYEE</Text>
          </View>
        ) : (
          <View style={styles.topBrand}>
            <View style={styles.idSquare}>
              <Text style={styles.idSquareText}>ID</Text>
            </View>
            <View style={styles.brandDivider} />
            <View>
              <Text style={styles.brandName}>IDYEE</Text>
              <Text style={styles.brandTag}>{t('SMART ENTRY')}</Text>
            </View>
          </View>
        )}

        <View style={styles.topRightRow}>
          <Pressable
            disabled={!onSecurityPress}
            onPress={onSecurityPress}
            accessibilityLabel={onSecurityPress ? 'Live API settings' : undefined}
            style={({ pressed }) => [styles.topRightChip, pressed && onSecurityPress ? { opacity: 0.78 } : null]}
          >
            <Icon name="shield" size={isDesktop ? 18 : 16} color={colors.white} strokeWidth={2} />
            {isDesktop ? <View style={styles.topRightDivider} /> : null}
            <Text style={[styles.topRightText, isDesktop ? styles.topRightTextDesktop : null]}>
              {t('Secure • Simple • Smart')}
            </Text>
          </Pressable>
          {isDesktop && !topLeftSlot ? <LanguageSwitcher variant="dark" compact /> : null}
        </View>
      </View>

      <View style={styles.bodyWrap}>
        <PortalScenicBackdrop isDesktop={isDesktop} width={width} />
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            isDesktop ? styles.scrollContentDesktop : null,
            isDesktop && centerDesktopContent ? styles.scrollContentCentered : null,
          ]}
          showsVerticalScrollIndicator={false}
        >
          {(!isDesktop || topLeftSlot) ? (
            <View style={[styles.langBar, isDesktop ? styles.langBarDesktop : null]}>
              <View>{topLeftSlot}</View>
              <LanguageSwitcher variant="light" compact />
            </View>
          ) : null}
          {children}
        </ScrollView>
      </View>
    </LinearGradient>
  );
}

function DesktopCityTreesLeft({ opacity }: { opacity: number }) {
  return (
    <Svg width={340} height={400} viewBox="0 0 340 400" style={{ opacity }}>
      {/* Soft distant skyline & main left apartment tower */}
      <Rect x="0" y="52" width="142" height="348" rx="6" fill="#ebf2fb" />
      <Rect x="116" y="152" width="84" height="248" rx="6" fill="#f2f7fd" />
      {[80, 110, 140, 170, 200, 230, 260].map((y) => (
        <React.Fragment key={`lw-${y}`}>
          <Rect x="18" y={y} width="18" height="18" rx="2.5" fill="#f8fbff" />
          <Rect x="50" y={y} width="18" height="18" rx="2.5" fill="#f8fbff" />
          <Rect x="82" y={y} width="18" height="18" rx="2.5" fill="#f8fbff" />
        </React.Fragment>
      ))}
      {[174, 204, 234, 264].map((y) => (
        <React.Fragment key={`lmw-${y}`}>
          <Rect x="132" y={y} width="14" height="15" rx="2" fill="#fafcff" />
          <Rect x="156" y={y} width="14" height="15" rx="2" fill="#fafcff" />
        </React.Fragment>
      ))}
      {/* Soft sage-green tree & bushes */}
      <Rect x="42" y="318" width="9" height="82" rx="4.5" fill="#c2cfc9" />
      <Circle cx="46" cy="276" r="50" fill="#cee3d4" />
      <Circle cx="58" cy="284" r="38" fill="#c0dac7" opacity={0.75} />
      <Circle cx="122" cy="368" r="28" fill="#d9eadc" />
      <Circle cx="158" cy="378" r="18" fill="#e2efe5" />
    </Svg>
  );
}

function DesktopCityTreesRight({ opacity }: { opacity: number }) {
  return (
    <Svg width={340} height={400} viewBox="0 0 340 400" style={{ opacity }}>
      {/* Tall modern stepped tower on right */}
      <Path d="M180 38 L340 8 V400 H180 Z" fill="#ebf2fb" />
      <Rect x="116" y="132" width="84" height="268" rx="6" fill="#f2f7fd" />
      {[62, 92, 122, 152, 182, 212, 242, 272].map((y) => (
        <React.Fragment key={`rw-${y}`}>
          <Rect x="202" y={y} width="20" height="19" rx="2.5" fill="#f8fbff" />
          <Rect x="236" y={y} width="20" height="19" rx="2.5" fill="#f8fbff" />
          <Rect x="270" y={y} width="20" height="19" rx="2.5" fill="#f8fbff" />
          <Rect x="304" y={y} width="20" height="19" rx="2.5" fill="#f8fbff" />
        </React.Fragment>
      ))}
      {[156, 186, 216, 246].map((y) => (
        <React.Fragment key={`rmw-${y}`}>
          <Rect x="132" y={y} width="14" height="15" rx="2" fill="#fafcff" />
          <Rect x="156" y={y} width="14" height="15" rx="2" fill="#fafcff" />
        </React.Fragment>
      ))}
      {/* Soft sage-green tree & bushes */}
      <Rect x="282" y="316" width="9" height="84" rx="4.5" fill="#c2cfc9" />
      <Circle cx="286" cy="274" r="52" fill="#cee3d4" />
      <Circle cx="274" cy="282" r="39" fill="#c0dac7" opacity={0.75} />
      <Circle cx="212" cy="368" r="28" fill="#d9eadc" />
      <Circle cx="176" cy="379" r="17" fill="#e2efe5" />
    </Svg>
  );
}

function PortalScenicBackdrop({ isDesktop, width }: { isDesktop: boolean; width: number }) {
  if (!isDesktop) {
    return (
      <View pointerEvents="none" style={styles.mobileBackdrop}>
        <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
          <Rect x="0" y="72" width="46" height="148" rx="4" fill="#d7e6f9" opacity={0.7} />
          <Rect x="8" y="88" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="25" y="88" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="8" y="108" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="25" y="108" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="8" y="128" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="25" y="128" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="38" y="102" width="28" height="118" rx="3" fill="#dfecfb" opacity={0.65} />

          <Rect x="352" y="66" width="48" height="154" rx="4" fill="#d7e6f9" opacity={0.7} />
          <Rect x="362" y="84" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="379" y="84" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="362" y="104" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="379" y="104" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="362" y="124" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="379" y="124" width="9" height="12" rx="1.5" fill="#ebf3fd" />
          <Rect x="330" y="104" width="26" height="116" rx="3" fill="#dfecfb" opacity={0.65} />

          <Path d="M0 198 Q95 178 205 196 T400 192 L400 220 L0 220 Z" fill="#e0efdf" opacity={0.85} />
          <Path d="M0 206 Q130 192 270 205 T400 202 L400 220 L0 220 Z" fill="#cde5cc" opacity={0.8} />

          <Rect x="16" y="176" width="4" height="28" rx="2" fill="#897562" opacity={0.7} />
          <Circle cx="18" cy="166" r="14" fill="#8ac482" opacity={0.85} />
          <Circle cx="36" cy="194" r="9" fill="#9cd094" opacity={0.8} />
          <Circle cx="49" cy="198" r="6" fill="#add9a6" opacity={0.8} />

          <Rect x="380" y="174" width="4" height="30" rx="2" fill="#897562" opacity={0.7} />
          <Circle cx="382" cy="164" r="15" fill="#8ac482" opacity={0.85} />
          <Circle cx="362" cy="194" r="9" fill="#9cd094" opacity={0.8} />
          <Circle cx="349" cy="198" r="6" fill="#add9a6" opacity={0.8} />
        </Svg>
      </View>
    );
  }

  const artOpacity = width >= 1120 ? 0.92 : width >= 940 ? 0.68 : 0.42;

  return (
    <View pointerEvents="none" style={styles.desktopBackdrop}>
      <View style={[styles.sideArtwork, styles.sideArtworkLeft]}>
        <DesktopCityTreesLeft opacity={artOpacity} />
      </View>
      <View style={[styles.sideArtwork, styles.sideArtworkRight]}>
        <DesktopCityTreesRight opacity={artOpacity} />
      </View>
      <LinearGradient
        colors={['rgba(255,255,255,0)', 'rgba(232,241,252,0.58)', '#e4eef9']}
        style={styles.desktopHorizonMist}
      />
    </View>
  );
}

interface PortalButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'navy' | 'outline';
  leftIcon?: IconName;
  showArrow?: boolean;
  desktopCompact?: boolean;
}

/** Full-width rounded action button matching crisp navy & outlined portal style. */
export function PortalButton({
  title,
  onPress,
  variant = 'navy',
  leftIcon,
  showArrow = true,
  desktopCompact = false,
}: PortalButtonProps) {
  const isNavy = variant === 'navy';
  const textColor = isNavy ? colors.white : '#0a2540';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.portalBtn,
        desktopCompact ? styles.portalBtnDesktop : null,
        isNavy ? styles.portalBtnNavy : styles.portalBtnOutline,
        pressed ? { opacity: 0.88 } : null,
      ]}
    >
      {leftIcon ? <Icon name={leftIcon} size={17} color={textColor} strokeWidth={2} /> : null}
      <Text style={[styles.portalBtnText, desktopCompact ? styles.portalBtnTextDesktop : null, { color: textColor }]}>
        {title}
      </Text>
      {showArrow ? <Icon name="arrow" size={16} color={textColor} strokeWidth={2.2} /> : null}
    </Pressable>
  );
}

interface PortalCardProps {
  title: string;
  subtitle: string;
  illustration: React.ReactNode;
  cornerTone?: 'blue' | 'mint' | 'lavender';
  badgeText?: string;
  desktopCentered?: boolean;
  fullHeight?: boolean;
  children: React.ReactNode;
}

/** Classic horizontal-row card on mobile; airy centered vertical card when desktopCentered is enabled. */
export function PortalRoleCard({
  title,
  subtitle,
  illustration,
  cornerTone,
  badgeText,
  desktopCentered = false,
  fullHeight = false,
  children,
}: PortalCardProps) {
  if (desktopCentered) {
    return (
      <View style={[styles.desktopCard, fullHeight ? styles.cardFill : null]}>
        {badgeText ? (
          <View style={styles.desktopBadgePill}>
            <Icon name="crown" size={11} color="#0c458f" strokeWidth={2.2} />
            <Text style={styles.badgeText}>{badgeText}</Text>
          </View>
        ) : null}

        <View style={styles.desktopCardBody}>
          <View style={styles.desktopIllusWrap}>{illustration}</View>
          <Text style={styles.desktopCardTitle}>{title}</Text>
          <Text style={styles.desktopCardSub}>{subtitle}</Text>
        </View>

        <View style={styles.desktopCardActions}>{children}</View>
      </View>
    );
  }

  const ribbonColor =
    cornerTone === 'mint'
      ? '#bcebd7'
      : cornerTone === 'lavender'
        ? '#ddd3fb'
        : cornerTone === 'blue'
          ? '#dceafc'
          : null;

  return (
    <View style={styles.card}>
      {ribbonColor ? (
        <View pointerEvents="none" style={[styles.cornerRibbon, { backgroundColor: ribbonColor }]}>
          {badgeText ? (
            <View style={styles.badgeInner}>
              <Icon name="crown" size={12} color="#0c458f" strokeWidth={2.2} />
              <Text style={styles.badgeText}>{badgeText}</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.cardTopRow}>
        <View style={styles.illusCircle}>{illustration}</View>
        <View style={styles.cardDivider} />
        <View style={styles.cardCopy}>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardSub}>{subtitle}</Text>
        </View>
      </View>

      <View style={styles.cardActions}>{children}</View>
    </View>
  );
}

export function GateHeroIllustration({ size = 94 }: { size?: number }) {
  return (
    <View style={styles.heroHalo}>
      <Svg width={size} height={size} viewBox="0 0 110 110">
        <Circle cx="55" cy="55" r="50" fill="#e4eefb" />
        {/* Outer stone/iron gate piers */}
        <Rect x="17" y="34" width="10.5" height="50" rx="2" fill="#072b59" />
        <Rect x="15" y="31" width="14.5" height="4.8" rx="2" fill="#17519c" />
        <Circle cx="22.2" cy="26" r="4.2" fill="#072b59" />

        <Rect x="82.5" y="34" width="10.5" height="50" rx="2" fill="#072b59" />
        <Rect x="80.5" y="31" width="14.5" height="4.8" rx="2" fill="#17519c" />
        <Circle cx="87.8" cy="26" r="4.2" fill="#072b59" />

        {/* Graceful double-arch wrought-iron gate */}
        <Path d="M27.5 82 V44 Q41 25 55 34 Q69 25 82.5 44 V82 Z" fill="none" stroke="#072b59" strokeWidth="3.2" />
        <Line x1="55" y1="34" x2="55" y2="82" stroke="#072b59" strokeWidth="3" />
        <Line x1="34" y1="39" x2="34" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="41" y1="34" x2="41" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="48" y1="33" x2="48" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="62" y1="33" x2="62" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="69" y1="34" x2="69" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="76" y1="39" x2="76" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="27.5" y1="60" x2="82.5" y2="60" stroke="#072b59" strokeWidth="2.5" />
        <Line x1="27.5" y1="73" x2="82.5" y2="73" stroke="#072b59" strokeWidth="1.9" />
        <Rect x="12" y="82" width="86" height="4.8" rx="2.4" fill="#072748" />

        {/* Verified emerald shield badge */}
        <Path d="M77 56 L93 62 V74 C93 84 85 90 77 94 C69 90 61 84 61 74 V62 Z" fill="#072748" stroke="#ffffff" strokeWidth="2.6" />
        <Path d="M77 60 L89 65 V74 C89 81 83 86 77 89 C71 86 65 81 65 74 V65 Z" fill="#10b981" />
        <Path d="M71 74 L75.5 78.5 L83.5 70" fill="none" stroke="#ffffff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

export function AdminAccessHeroIllustration() {
  return (
    <View style={styles.heroHalo}>
      <Svg width={116} height={92} viewBox="0 0 132 104">
        <Ellipse cx="66" cy="54" rx="58" ry="44" fill="#dbe9fb" />
        <Path d="M22 76 Q10 62 18 46 Q28 58 26 76 Z" fill="#c7dcf8" />
        <Path d="M110 76 Q122 62 114 46 Q104 58 106 76 Z" fill="#c7dcf8" />

        <Rect x="30" y="20" width="72" height="48" rx="6" fill="#072748" />
        <Rect x="35" y="25" width="62" height="38" rx="3" fill="#e9f2fc" />
        <Circle cx="48" cy="40" r="8" fill="#a8caf5" />
        <Circle cx="48" cy="38" r="3" fill="#3a7bd5" />
        <Path d="M43 45 Q48 41 53 45" fill="#3a7bd5" />
        <Rect x="60" y="34" width="28" height="4.5" rx="2.2" fill="#82b2ef" />
        <Rect x="60" y="42" width="20" height="3.5" rx="1.7" fill="#b4d2f7" />
        <Rect x="42" y="53" width="46" height="4" rx="2" fill="#c4dcf9" />

        <Path d="M22 68 H110 L104 75 H28 Z" fill="#6b96cc" />
        <Rect x="56" y="68" width="20" height="2.5" rx="1" fill="#dceafc" />

        <Circle cx="94" cy="64" r="16" fill="#072748" stroke="#ffffff" strokeWidth="2.5" />
        <Circle cx="94" cy="64" r="5.5" fill="none" stroke="#ffffff" strokeWidth="3" />
        <Path
          d="M94 53 V56 M94 72 V75 M83 64 H86 M102 64 H105 M86.2 56.2 L88.4 58.4 M99.6 69.6 L101.8 71.8 M101.8 56.2 L99.6 58.4 M88.4 69.6 L86.2 71.8"
          stroke="#ffffff"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

export function IndividualCardIllustration({ size = 80 }: { size?: number }) {
  const clipId = `indiv-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id={clipId}>
          <Circle cx="50" cy="50" r="46" />
        </ClipPath>
      </Defs>
      <Circle cx="50" cy="50" r="46" fill="#e6effb" />
      <G clipPath={`url(#${clipId})`}>
        {/* Polo shoulders & collar clipped flush inside circle */}
        <Path d="M13 100 C14 70 28 60 47 60 C66 60 79 70 81 100 Z" fill="#19529d" />
        <Path d="M37 60 L47 72 L57 60 Z" fill="#103972" />
        <Rect x="45.2" y="69" width="3.6" height="12" rx="1.8" fill="#0d2f5e" />

        {/* Neck, ears & face */}
        <Rect x="41.5" y="48" width="11" height="14" rx="5" fill="#e6b48c" />
        <Circle cx="34" cy="39" r="3.4" fill="#eab890" />
        <Circle cx="60" cy="39" r="3.4" fill="#eab890" />
        <Path d="M34.5 34 C34.5 22 59.5 22 59.5 34 V41 C59.5 49 53.5 53 47 53 C40.5 53 34.5 49 34.5 41 Z" fill="#f3c6a0" />

        {/* Courier baseball cap */}
        <Path d="M33.5 33 C33.5 18 60.5 18 60.5 33 Z" fill="#124180" />
        <Path d="M34 31.5 Q47 26 60 31.5" fill="none" stroke="#1e5cb0" strokeWidth="2.2" />
        <Path d="M34 32.5 H64 C66.5 32.5 66.5 35.8 60.5 35.8 H34 Z" fill="#0b2e5e" />

        {/* Parcel cardboard box & hand */}
        <Rect x="48" y="55" width="34" height="34" rx="3" fill="#c89460" stroke="#ae7947" strokeWidth="1.4" />
        <Rect x="77" y="56" width="5" height="32" rx="1" fill="#b78350" />
        <Rect x="62" y="55" width="7.5" height="10" fill="#e8c395" />
        <Rect x="64.5" y="69" width="11.5" height="8" rx="1.5" fill="#ffffff" />
        <Line x1="66.5" y1="72" x2="73.5" y2="72" stroke="#9db2cb" strokeWidth="1.4" />
        <Line x1="66.5" y1="74.8" x2="71.5" y2="74.8" stroke="#c3d1e3" strokeWidth="1.3" />
        <Circle cx="47.5" cy="72" r="4.8" fill="#f1c39c" />
      </G>
    </Svg>
  );
}

export function AdminCardIllustration({ size = 80 }: { size?: number }) {
  const clipId = `admin-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Defs>
        <ClipPath id={clipId}>
          <Circle cx="50" cy="50" r="46" />
        </ClipPath>
      </Defs>
      <Circle cx="50" cy="50" r="46" fill="#e6effb" />
      <G clipPath={`url(#${clipId})`}>
        {/* Multi-story blue corporate building */}
        <Rect x="50" y="18" width="29" height="80" rx="3" fill="#3a74c8" />
        <Rect x="71" y="21" width="8" height="77" rx="2" fill="#2c60ad" />
        {[26, 36.5, 47, 57.5, 68].map((y) => (
          <React.Fragment key={`aw-${y}`}>
            <Rect x="54" y={y} width="5.8" height="6" rx="1.2" fill="#d7e8fc" />
            <Rect x="62.5" y={y} width="5.8" height="6" rx="1.2" fill="#d7e8fc" />
          </React.Fragment>
        ))}

        {/* Suited Administrator */}
        <Path d="M12 100 C13 71 24 62 39 62 C54 62 65 71 66 100 Z" fill="#092447" />
        <Polygon points="32,62 46,62 39,82" fill="#ffffff" />
        <Polygon points="34,62 39,79 29,75" fill="#133868" />
        <Polygon points="44,62 39,79 49,75" fill="#133868" />
        <Polygon points="37.2,63 40.8,63 42,81 39,85 36,81" fill="#1b59ab" />

        {/* Neck, ears, head & sleek hair */}
        <Rect x="34" y="50" width="10" height="13" rx="4.5" fill="#e6b48c" />
        <Circle cx="27" cy="41" r="3.2" fill="#eab890" />
        <Circle cx="51" cy="41" r="3.2" fill="#eab890" />
        <Path d="M27.5 36 C27.5 23 50.5 23 50.5 36 V43 C50.5 51 45 55 39 55 C33 55 27.5 51 27.5 43 Z" fill="#f3c6a0" />
        <Path d="M26.5 38 C26.5 22 51.5 22 51.5 38 C49 29 31 28 26.5 38 Z" fill="#172336" />
      </G>
    </Svg>
  );
}

export function MainAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      <Rect x="24" y="21" width="36" height="53" rx="3" fill="#0b3a75" />
      <Path d="M52 21 L66 28 V74 H52 Z" fill="#1b5eb5" />
      <Rect x="30" y="28" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="28" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="30" y="39" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="39" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="30" y="50" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="50" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="34" y="61" width="8" height="13" rx="1" fill="#82b4f6" />
      <Rect x="21" y="55" width="3.5" height="19" rx="1.5" fill="#7c6d5c" />
      <Circle cx="22.5" cy="49" r="9" fill="#5da657" />
      <Rect x="64" y="57" width="3.5" height="17" rx="1.5" fill="#7c6d5c" />
      <Circle cx="66" cy="52" r="7.5" fill="#68b162" />
      <Rect x="16" y="73" width="58" height="4" rx="2" fill="#b4d0f5" />
    </Svg>
  );
}

export function SubAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      <Path d="M18 82 C18 62 30 56 45 56 C60 56 72 62 72 82 Z" fill="#0b3a75" />
      <Polygon points="38,56 52,56 45,67" fill="#2c6fb0" />
      <Rect x="40" y="47" width="10" height="10" rx="4" fill="#e8b892" />
      <Circle cx="45" cy="37" r="12" fill="#f1c6a3" />
      <Path d="M29 31 L45 19 L61 31 Z" fill="#072748" />
      <Rect x="31" y="29" width="28" height="4.5" rx="2" fill="#17519c" />
      <Circle cx="45" cy="25" r="2.6" fill="#dceafc" />
      <Path d="M53 63 L62 66 V71 C62 76 57.5 79 53 81 C48.5 79 44 76 44 71 V66 Z" fill="#7cb6f5" stroke="#ffffff" strokeWidth="1.4" />
    </Svg>
  );
}

export function SubEventAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      <Rect x="19" y="25" width="46" height="44" rx="6" fill="#ffffff" stroke="#1b5eb5" strokeWidth="2.5" />
      <Path d="M19 33 C19 28 22 25 27 25 H57 C62 25 65 28 65 33 V37 H19 Z" fill="#1b5eb5" />
      <Rect x="29" y="20" width="5" height="9" rx="2.5" fill="#072748" />
      <Rect x="50" y="20" width="5" height="9" rx="2.5" fill="#072748" />
      <Rect x="26" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="38" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="50" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="26" y="55" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="38" y="55" width="7" height="7" rx="1.5" fill="#9bc2f7" />
      <Polygon points="54,59 73,49 76,70 55,64" fill="#1b5eb5" stroke="#072748" strokeWidth="1.8" />
      <Rect x="59" y="64" width="4.5" height="9" rx="1.8" fill="#072748" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    backgroundColor: '#072748',
    paddingHorizontal: 18,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  topBarDesktop: {
    paddingHorizontal: 32,
    paddingVertical: 13,
    minHeight: 62,
  },
  topBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  idSquare: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  idSquareText: {
    color: '#072748',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0.3,
  },
  brandDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  brandName: {
    color: colors.white,
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: 0.6,
    lineHeight: 20,
  },
  brandNameDesktop: {
    color: colors.white,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  brandTag: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 1,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  topRightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 99,
  },
  topRightDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255,255,255,0.34)',
    marginHorizontal: 2,
  },
  topRightText: {
    color: 'rgba(255,255,255,0.94)',
    fontSize: 11.5,
    fontWeight: '600',
  },
  topRightTextDesktop: {
    fontSize: 13.5,
    letterSpacing: 0.2,
  },
  bodyWrap: {
    flex: 1,
    position: 'relative',
  },
  mobileBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 230,
  },
  desktopBackdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 410,
    overflow: 'hidden',
  },
  sideArtwork: {
    position: 'absolute',
    bottom: 0,
  },
  sideArtworkLeft: {
    left: 0,
  },
  sideArtworkRight: {
    right: 0,
  },
  desktopHorizonMist: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 112,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 34,
    alignItems: 'center',
  },
  scrollContentDesktop: {
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 42,
  },
  scrollContentCentered: {
    justifyContent: 'center',
    paddingTop: 28,
    paddingBottom: 48,
  },
  langBar: {
    width: '100%',
    maxWidth: 900,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  langBarDesktop: {
    maxWidth: 1080,
    marginBottom: 10,
  },
  heroHalo: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  card: {
    position: 'relative',
    backgroundColor: colors.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#e2ebf7',
    padding: 18,
    overflow: 'hidden',
    ...cardShadow,
  },
  desktopCard: {
    position: 'relative',
    backgroundColor: '#ffffff',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e3ecf7',
    paddingHorizontal: 32,
    paddingTop: 30,
    paddingBottom: 30,
    shadowColor: '#0a2540',
    shadowOpacity: 0.08,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 12 },
    elevation: 5,
    ...(Platform.OS === 'web'
      ? ({ boxShadow: '0 14px 36px rgba(10, 37, 64, 0.08), 0 2px 8px rgba(10, 37, 64, 0.04)' } as Record<string, unknown>)
      : null),
  },
  cardFill: {
    flex: 1,
  },
  cornerRibbon: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderBottomLeftRadius: 26,
    paddingHorizontal: 14,
    paddingVertical: 7,
    minWidth: 58,
    minHeight: 24,
  },
  badgeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  desktopBadgePill: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#e8f1fc',
    borderWidth: 1,
    borderColor: '#cde0f6',
    borderRadius: 99,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#0c458f',
    fontSize: 12,
    fontWeight: '700',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  illusCircle: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardDivider: {
    width: 1,
    height: 64,
    backgroundColor: '#e5edf7',
  },
  cardCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  cardTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: colors.navy,
  },
  cardSub: {
    fontSize: 13.5,
    color: '#4e627a',
    lineHeight: 19,
    marginTop: 4,
  },
  cardActions: {
    marginTop: 16,
    gap: 10,
  },
  desktopCardBody: {
    alignItems: 'center',
  },
  desktopIllusWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  desktopCardTitle: {
    fontSize: 22.5,
    fontWeight: '800',
    color: '#0a2540',
    textAlign: 'center',
  },
  desktopCardSub: {
    fontSize: 15,
    color: '#4e627a',
    lineHeight: 22,
    marginTop: 8,
    textAlign: 'center',
    maxWidth: 270,
  },
  desktopCardActions: {
    marginTop: 'auto',
    paddingTop: 24,
    gap: 10,
  },
  portalBtn: {
    minHeight: 48,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  portalBtnDesktop: {
    minHeight: 50,
    borderRadius: 11,
  },
  portalBtnNavy: {
    backgroundColor: '#072b59',
  },
  portalBtnOutline: {
    backgroundColor: '#f7fafe',
    borderWidth: 1,
    borderColor: '#cad9ec',
  },
  portalBtnText: {
    fontSize: 15,
    fontWeight: '700',
  },
  portalBtnTextDesktop: {
    fontSize: 15.5,
    fontWeight: '700',
  },
});
