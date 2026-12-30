import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Ellipse, Line, Path, Polygon, Rect } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { cardShadow, colors } from '../theme';
import { Icon, type IconName } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';

interface PortalPageShellProps {
  children: React.ReactNode;
  onSecurityPress?: () => void;
  topLeftSlot?: React.ReactNode;
}

/** Shared navy top bar, soft sky gradient, and subtle cityscape backdrop for auth entry screens. */
export function PortalPageShell({ children, onSecurityPress, topLeftSlot }: PortalPageShellProps) {
  const { t } = useApp();
  return (
    <LinearGradient colors={['#eaf2fd', '#f4f8fe', '#e4eefb']} style={styles.root}>
      <View style={styles.topBar}>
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

        <Pressable
          disabled={!onSecurityPress}
          onPress={onSecurityPress}
          accessibilityLabel={onSecurityPress ? 'Live API settings' : undefined}
          style={({ pressed }) => [styles.topRightChip, pressed && onSecurityPress ? { opacity: 0.78 } : null]}
        >
          <Icon name="shield" size={16} color={colors.white} strokeWidth={2} />
          <Text style={styles.topRightText}>{t('Secure • Simple • Smart')}</Text>
        </Pressable>
      </View>

      <View style={styles.bodyWrap}>
        <PortalScenicBackdrop />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.langBar}>
            <View>{topLeftSlot}</View>
            <LanguageSwitcher variant="light" compact />
          </View>
          {children}
        </ScrollView>
      </View>
    </LinearGradient>
  );
}

function PortalScenicBackdrop() {
  return (
    <View pointerEvents="none" style={styles.backdrop}>
      <Svg width="100%" height="100%" viewBox="0 0 400 220" preserveAspectRatio="none">
        {/* Left faint city silhouette */}
        <Rect x="0" y="72" width="46" height="148" rx="4" fill="#d7e6f9" opacity={0.7} />
        <Rect x="8" y="88" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="25" y="88" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="8" y="108" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="25" y="108" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="8" y="128" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="25" y="128" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="38" y="102" width="28" height="118" rx="3" fill="#dfecfb" opacity={0.65} />

        {/* Right faint city silhouette */}
        <Rect x="352" y="66" width="48" height="154" rx="4" fill="#d7e6f9" opacity={0.7} />
        <Rect x="362" y="84" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="379" y="84" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="362" y="104" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="379" y="104" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="362" y="124" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="379" y="124" width="9" height="12" rx="1.5" fill="#ebf3fd" />
        <Rect x="330" y="104" width="26" height="116" rx="3" fill="#dfecfb" opacity={0.65} />

        {/* Soft rolling hills at bottom */}
        <Path d="M0 198 Q95 178 205 196 T400 192 L400 220 L0 220 Z" fill="#e0efdf" opacity={0.85} />
        <Path d="M0 206 Q130 192 270 205 T400 202 L400 220 L0 220 Z" fill="#cde5cc" opacity={0.8} />

        {/* Left & right stylized trees */}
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

interface PortalButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'navy' | 'outline';
  leftIcon?: IconName;
  showArrow?: boolean;
}

/** Full-width rounded action button matching the dark navy & crisp outlined portal style. */
export function PortalButton({
  title,
  onPress,
  variant = 'navy',
  leftIcon,
  showArrow = true,
}: PortalButtonProps) {
  const isNavy = variant === 'navy';
  const textColor = isNavy ? colors.white : '#0a2540';
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.portalBtn,
        isNavy ? styles.portalBtnNavy : styles.portalBtnOutline,
        pressed ? { opacity: 0.88 } : null,
      ]}
    >
      {leftIcon ? <Icon name={leftIcon} size={17} color={textColor} strokeWidth={2} /> : null}
      <Text style={[styles.portalBtnText, { color: textColor }]}>{title}</Text>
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
  children: React.ReactNode;
}

/** Card layout with circular illustration, vertical separator, title/copy, and bottom actions. */
export function PortalRoleCard({
  title,
  subtitle,
  illustration,
  cornerTone,
  badgeText,
  children,
}: PortalCardProps) {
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

export function GateHeroIllustration() {
  return (
    <View style={styles.heroHalo}>
      <Svg width={94} height={94} viewBox="0 0 110 110">
        <Circle cx="55" cy="55" r="50" fill="#dbe9fb" />
        {/* Left & right gate pillars */}
        <Rect x="16" y="34" width="12" height="52" rx="2" fill="#0b366d" />
        <Rect x="14" y="31" width="16" height="5" rx="2" fill="#17519c" />
        <Circle cx="22" cy="26" r="4.5" fill="#0b366d" />

        <Rect x="82" y="34" width="12" height="52" rx="2" fill="#0b366d" />
        <Rect x="80" y="31" width="16" height="5" rx="2" fill="#17519c" />
        <Circle cx="88" cy="26" r="4.5" fill="#0b366d" />

        {/* Arched wrought-iron gate */}
        <Path d="M28 84 V44 Q55 24 82 44 V84 Z" fill="none" stroke="#0b366d" strokeWidth="3.5" />
        <Line x1="55" y1="34" x2="55" y2="84" stroke="#0b366d" strokeWidth="3" />
        <Line x1="36" y1="42" x2="36" y2="84" stroke="#0b366d" strokeWidth="2.4" />
        <Line x1="45" y1="37" x2="45" y2="84" stroke="#0b366d" strokeWidth="2.4" />
        <Line x1="65" y1="37" x2="65" y2="84" stroke="#0b366d" strokeWidth="2.4" />
        <Line x1="74" y1="42" x2="74" y2="84" stroke="#0b366d" strokeWidth="2.4" />
        <Line x1="28" y1="62" x2="82" y2="62" stroke="#0b366d" strokeWidth="2.6" />
        <Rect x="12" y="83" width="86" height="5" rx="2.5" fill="#072748" />

        {/* Verified emerald/navy shield badge */}
        <Path d="M77 56 L93 62 V74 C93 84 85 90 77 94 C69 90 61 84 61 74 V62 Z" fill="#072748" stroke="#ffffff" strokeWidth="2.5" />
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
        {/* Soft leaf accents */}
        <Path d="M22 76 Q10 62 18 46 Q28 58 26 76 Z" fill="#c7dcf8" />
        <Path d="M110 76 Q122 62 114 46 Q104 58 106 76 Z" fill="#c7dcf8" />

        {/* Laptop body */}
        <Rect x="30" y="20" width="72" height="48" rx="6" fill="#072748" />
        <Rect x="35" y="25" width="62" height="38" rx="3" fill="#e9f2fc" />
        {/* Profile card inside laptop */}
        <Circle cx="48" cy="40" r="8" fill="#a8caf5" />
        <Circle cx="48" cy="38" r="3" fill="#3a7bd5" />
        <Path d="M43 45 Q48 41 53 45" fill="#3a7bd5" />
        <Rect x="60" y="34" width="28" height="4.5" rx="2.2" fill="#82b2ef" />
        <Rect x="60" y="42" width="20" height="3.5" rx="1.7" fill="#b4d2f7" />
        <Rect x="42" y="53" width="46" height="4" rx="2" fill="#c4dcf9" />

        {/* Laptop base */}
        <Path d="M22 68 H110 L104 75 H28 Z" fill="#6b96cc" />
        <Rect x="56" y="68" width="20" height="2.5" rx="1" fill="#dceafc" />

        {/* Overlapping dark navy gear badge */}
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

export function IndividualCardIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      {/* Shoulders / blue polo */}
      <Path d="M20 80 C20 62 31 56 45 56 C59 56 70 62 70 80 Z" fill="#17519c" />
      {/* Head & neck */}
      <Rect x="40" y="47" width="10" height="11" rx="4" fill="#e8b892" />
      <Circle cx="45" cy="36" r="13" fill="#f1c6a3" />
      {/* Blue cap */}
      <Path d="M31 33 C31 21 59 21 59 33 Z" fill="#0b366d" />
      <Path d="M31 33 H62 C64 33 64 36 59 36 H31 Z" fill="#17519c" />
      {/* Cardboard parcel box */}
      <Rect x="44" y="53" width="33" height="25" rx="3" fill="#c9935f" stroke="#a67242" strokeWidth="1.5" />
      <Rect x="57" y="53" width="7" height="9" fill="#e6be8a" />
      <Rect x="62" y="64" width="10" height="7" rx="1.5" fill="#ffffff" />
      <Line x1="64" y1="67" x2="70" y2="67" stroke="#9db2cb" strokeWidth="1.4" />
      {/* Hand holding box */}
      <Circle cx="44" cy="67" r="4" fill="#f1c6a3" />
    </Svg>
  );
}

export function AdminCardIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      {/* Office building on right */}
      <Rect x="46" y="20" width="30" height="58" rx="3" fill="#2e6dc0" />
      <Rect x="51" y="26" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="62" y="26" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="51" y="36" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="62" y="36" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="51" y="46" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="62" y="46" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="51" y="56" width="6" height="6" rx="1" fill="#cfe2fb" />
      <Rect x="62" y="56" width="6" height="6" rx="1" fill="#cfe2fb" />

      {/* Suited Admin figure */}
      <Path d="M14 82 C14 62 24 56 36 56 C48 56 58 62 58 82 Z" fill="#072748" />
      <Polygon points="31,56 41,56 36,72" fill="#ffffff" />
      <Polygon points="34.5,58 37.5,58 38.5,73 36,76 33.5,73" fill="#1b5eb5" />
      <Circle cx="36" cy="40" r="12" fill="#f1c6a3" />
      <Path d="M24 38 C24 26 48 26 48 38 C45 31 27 31 24 38 Z" fill="#1c2738" />
    </Svg>
  );
}

export function MainAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      {/* Main building */}
      <Rect x="24" y="21" width="38" height="53" rx="3" fill="#0b3a75" />
      <Path d="M52 21 L66 28 V74 H52 Z" fill="#1b5eb5" />
      {/* Windows */}
      <Rect x="30" y="28" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="28" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="30" y="40" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="40" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="30" y="52" width="6" height="7" rx="1" fill="#ffffff" />
      <Rect x="40" y="52" width="6" height="7" rx="1" fill="#ffffff" />
      {/* Door */}
      <Rect x="34" y="63" width="8" height="11" rx="1" fill="#7fb3f5" />
      {/* Green bushes */}
      <Circle cx="21" cy="70" r="7" fill="#46a360" />
      <Circle cx="68" cy="70" r="7" fill="#46a360" />
      <Rect x="15" y="73" width="60" height="4" rx="2" fill="#68b97e" />
    </Svg>
  );
}

export function SubAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      {/* Uniform body */}
      <Path d="M18 82 C18 62 29 56 45 56 C61 56 72 62 72 82 Z" fill="#0b3a75" />
      <Polygon points="38,56 52,56 45,67" fill="#2c6fb0" />
      {/* Neck & face */}
      <Rect x="40" y="47" width="10" height="10" rx="4" fill="#e8b892" />
      <Circle cx="45" cy="37" r="12" fill="#f1c6a3" />
      {/* Guard peaked cap */}
      <Path d="M29 31 L45 19 L61 31 Z" fill="#072748" />
      <Rect x="31" y="29" width="28" height="4.5" rx="2" fill="#17519c" />
      <Circle cx="45" cy="25" r="2.6" fill="#dceafc" />
      {/* Shield badge on chest */}
      <Path d="M53 63 L62 66 V71 C62 76 57.5 79 53 81 C48.5 79 44 76 44 71 V66 Z" fill="#7cb6f5" stroke="#ffffff" strokeWidth="1.4" />
    </Svg>
  );
}

export function SubEventAdminIllustration() {
  return (
    <Svg width={80} height={80} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="42" fill="#e2edfb" />
      {/* Calendar body */}
      <Rect x="19" y="25" width="46" height="44" rx="6" fill="#ffffff" stroke="#1b5eb5" strokeWidth="2.5" />
      <Path d="M19 33 C19 28 22 25 27 25 H57 C62 25 65 28 65 33 V37 H19 Z" fill="#1b5eb5" />
      <Rect x="29" y="20" width="5" height="9" rx="2.5" fill="#072748" />
      <Rect x="50" y="20" width="5" height="9" rx="2.5" fill="#072748" />
      {/* Calendar grid cells */}
      <Rect x="26" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="38" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="50" y="43" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="26" y="55" width="7" height="7" rx="1.5" fill="#cfe2fb" />
      <Rect x="38" y="55" width="7" height="7" rx="1.5" fill="#9bc2f7" />
      {/* Overlapping megaphone */}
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
  topBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  brandTag: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 8.5,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 1,
  },
  topRightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 99,
  },
  topRightText: {
    color: 'rgba(255,255,255,0.94)',
    fontSize: 11.5,
    fontWeight: '600',
  },
  bodyWrap: {
    flex: 1,
    position: 'relative',
  },
  backdrop: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 230,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 34,
    alignItems: 'center',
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
});
