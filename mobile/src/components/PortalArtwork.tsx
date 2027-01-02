import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Line, Path, Polygon, Rect } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { cardShadow, colors } from '../theme';
import { Icon, type IconName } from './Icon';
import { LanguageSwitcher } from './LanguageSwitcher';

interface PortalPageShellProps {
  children: React.ReactNode;
  onSecurityPress?: () => void;
  topLeftSlot?: React.ReactNode;
}

/** Shared navy top bar, clean sky gradient, and non-stretched subtle skyline accents for auth screens. */
export function PortalPageShell({ children, onSecurityPress, topLeftSlot }: PortalPageShellProps) {
  const { t } = useApp();
  return (
    <LinearGradient colors={['#f5f8fd', '#eef4fc', '#e7effa']} style={styles.root}>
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
  const { width } = useWindowDimensions();
  const showSideCity = width >= 720;

  return (
    <View pointerEvents="none" style={styles.backdrop}>
      {showSideCity ? (
        <>
          <View style={[styles.sideBuilding, styles.sideBuildingLeft]}>
            <Svg width={210} height={190} viewBox="0 0 210 190">
              <Rect x="0" y="54" width="64" height="136" rx="4" fill="#d9e6f6" opacity={0.58} />
              <Rect x="12" y="72" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="34" y="72" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="12" y="96" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="34" y="96" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="12" y="120" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="34" y="120" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="56" y="94" width="44" height="96" rx="4" fill="#e2ecf8" opacity={0.62} />
              <Rect x="68" y="110" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="82" y="110" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="68" y="130" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="82" y="130" width="9" height="11" rx="1.5" fill="#f3f7fd" />
            </Svg>
          </View>
          <View style={[styles.sideBuilding, styles.sideBuildingRight]}>
            <Svg width={210} height={190} viewBox="0 0 210 190">
              <Rect x="144" y="42" width="66" height="148" rx="4" fill="#d9e6f6" opacity={0.58} />
              <Rect x="158" y="60" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="180" y="60" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="158" y="84" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="180" y="84" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="158" y="108" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="180" y="108" width="12" height="14" rx="2" fill="#f0f5fc" />
              <Rect x="108" y="88" width="44" height="102" rx="4" fill="#e2ecf8" opacity={0.62} />
              <Rect x="118" y="104" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="132" y="104" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="118" y="124" width="9" height="11" rx="1.5" fill="#f3f7fd" />
              <Rect x="132" y="124" width="9" height="11" rx="1.5" fill="#f3f7fd" />
            </Svg>
          </View>
        </>
      ) : null}
      <View style={styles.groundLine} />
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

/** Full-width rounded action button matching the crisp navy & outlined portal style. */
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
      {leftIcon ? <Icon name={leftIcon} size={16} color={textColor} strokeWidth={2} /> : null}
      <Text style={[styles.portalBtnText, { color: textColor }]}>{title}</Text>
      {showArrow ? <Icon name="arrow" size={15} color={textColor} strokeWidth={2.2} /> : null}
    </Pressable>
  );
}

interface PortalCardProps {
  title: string;
  subtitle: string;
  illustration: React.ReactNode;
  badgeText?: string;
  fullHeight?: boolean;
  children: React.ReactNode;
}

/** Centered vertical card layout matching clean non-cluttered portal cards across welcome & access selection screens. */
export function PortalRoleCard({
  title,
  subtitle,
  illustration,
  badgeText,
  fullHeight = false,
  children,
}: PortalCardProps) {
  return (
    <View style={[styles.card, fullHeight ? styles.cardFill : null]}>
      {badgeText ? (
        <View style={styles.badgePill}>
          <Icon name="crown" size={11} color="#0c458f" strokeWidth={2.2} />
          <Text style={styles.badgeText}>{badgeText}</Text>
        </View>
      ) : null}

      <View style={styles.cardCenterBody}>
        <View style={styles.illusCircle}>{illustration}</View>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub}>{subtitle}</Text>
      </View>

      <View style={styles.cardActions}>{children}</View>
    </View>
  );
}

export function GateHeroIllustration() {
  return (
    <View style={styles.heroHalo}>
      <Svg width={86} height={86} viewBox="0 0 110 110">
        <Circle cx="55" cy="55" r="49" fill="#e1ecfb" />
        <Rect x="18" y="36" width="10" height="48" rx="2" fill="#072b59" />
        <Rect x="15" y="33" width="16" height="4.5" rx="2" fill="#17519c" />
        <Circle cx="23" cy="28" r="4" fill="#072b59" />

        <Rect x="82" y="36" width="10" height="48" rx="2" fill="#072b59" />
        <Rect x="79" y="33" width="16" height="4.5" rx="2" fill="#17519c" />
        <Circle cx="87" cy="28" r="4" fill="#072b59" />

        <Path d="M28 82 V45 Q55 25 82 45 V82 Z" fill="none" stroke="#072b59" strokeWidth="3.2" />
        <Line x1="55" y1="35" x2="55" y2="82" stroke="#072b59" strokeWidth="2.8" />
        <Line x1="36" y1="43" x2="36" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="45" y1="38" x2="45" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="65" y1="38" x2="65" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="74" y1="43" x2="74" y2="82" stroke="#072b59" strokeWidth="2.2" />
        <Line x1="28" y1="62" x2="82" y2="62" stroke="#072b59" strokeWidth="2.4" />
        <Rect x="13" y="81" width="84" height="4.5" rx="2.2" fill="#072748" />

        <Path d="M77 56 L92 61.5 V73 C92 82.5 84.5 88.5 77 92 C69.5 88.5 62 82.5 62 73 V61.5 Z" fill="#072748" stroke="#ffffff" strokeWidth="2.2" />
        <Path d="M77 60 L88.5 64.5 V73 C88.5 80 83 84.5 77 87.5 C71 84.5 65.5 80 65.5 73 V64.5 Z" fill="#10b981" />
        <Path d="M71.5 73 L75.5 77 L83 69.5" fill="none" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </View>
  );
}

export function AdminAccessHeroIllustration() {
  return (
    <View style={styles.heroHalo}>
      <Svg width={96} height={80} viewBox="0 0 120 96">
        <Circle cx="60" cy="48" r="44" fill="#e1ecfb" />
        <Rect x="28" y="22" width="64" height="42" rx="5" fill="#072748" />
        <Rect x="32.5" y="26.5" width="55" height="33" rx="2.5" fill="#eff5fd" />
        <Circle cx="44" cy="39" r="6.5" fill="#b7d3f7" />
        <Circle cx="44" cy="37.5" r="2.5" fill="#17519c" />
        <Path d="M40 43.5 Q44 40 48 43.5" fill="#17519c" />
        <Rect x="55" y="34" width="24" height="4" rx="2" fill="#7aaae9" />
        <Rect x="55" y="41" width="17" height="3.2" rx="1.6" fill="#bad4f7" />
        <Rect x="39" y="51" width="40" height="3.5" rx="1.75" fill="#c7def9" />
        <Path d="M21 64 H99 L94 70 H26 Z" fill="#6b96cc" />
        <Circle cx="86" cy="60" r="14" fill="#072748" stroke="#ffffff" strokeWidth="2.4" />
        <Circle cx="86" cy="60" r="4.8" fill="none" stroke="#ffffff" strokeWidth="2.6" />
        <Path
          d="M86 50.5 V53 M86 67 V69.5 M76.5 60 H79 M93 60 H95.5 M79.2 53.2 L81 55 M91 65 L92.8 66.8 M92.8 53.2 L91 55 M81 65 L79.2 66.8"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

export function IndividualCardIllustration() {
  return (
    <Svg width={78} height={78} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="41" fill="#e6effb" />
      <Path d="M20 79 C20 62 30 56 44 56 C58 56 68 62 68 79 Z" fill="#17519c" />
      <Rect x="39.5" y="47" width="9" height="10" rx="4" fill="#e8b892" />
      <Circle cx="44" cy="36" r="12" fill="#f1c6a3" />
      <Path d="M31 33 C31 22 57 22 57 33 Z" fill="#072b59" />
      <Path d="M31 33 H60 C62 33 62 35.8 57 35.8 H31 Z" fill="#17519c" />
      <Rect x="45" y="54" width="31" height="23" rx="3" fill="#c9935f" stroke="#a67242" strokeWidth="1.4" />
      <Rect x="57" y="54" width="6.5" height="8" fill="#e6be8a" />
      <Rect x="62" y="64" width="9" height="6" rx="1.2" fill="#ffffff" />
      <Circle cx="45" cy="66" r="3.6" fill="#f1c6a3" />
    </Svg>
  );
}

export function AdminCardIllustration() {
  return (
    <Svg width={78} height={78} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="41" fill="#e6effb" />
      <Rect x="47" y="21" width="28" height="56" rx="3" fill="#2b6ac0" />
      <Rect x="52" y="27" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="62" y="27" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="52" y="36.5" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="62" y="36.5" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="52" y="46" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="62" y="46" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="52" y="55.5" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />
      <Rect x="62" y="55.5" width="5.5" height="5.5" rx="1" fill="#d7e8fc" />

      <Path d="M15 80 C15 62 24 56 36 56 C48 56 57 62 57 80 Z" fill="#072748" />
      <Polygon points="31.5,56 40.5,56 36,71" fill="#ffffff" />
      <Polygon points="34.7,58 37.3,58 38.2,72 36,75 33.8,72" fill="#1b5eb5" />
      <Circle cx="36" cy="40" r="11.5" fill="#f1c6a3" />
      <Path d="M24.5 38 C24.5 26.5 47.5 26.5 47.5 38 C44.5 31.5 27.5 31.5 24.5 38 Z" fill="#182334" />
    </Svg>
  );
}

export function MainAdminIllustration() {
  return (
    <Svg width={74} height={74} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="40" fill="#e6effb" />
      <Rect x="24" y="22" width="36" height="51" rx="3" fill="#0b3a75" />
      <Path d="M52 22 L65 28.5 V73 H52 Z" fill="#1b5eb5" />
      <Rect x="30" y="29" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="40" y="29" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="30" y="40" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="40" y="40" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="30" y="51" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="40" y="51" width="6" height="6.5" rx="1" fill="#ffffff" />
      <Rect x="34.5" y="62" width="7" height="11" rx="1" fill="#82b4f6" />
      <Rect x="18" y="72.5" width="54" height="3.5" rx="1.75" fill="#bfd7f6" />
    </Svg>
  );
}

export function SubAdminIllustration() {
  return (
    <Svg width={74} height={74} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="40" fill="#e6effb" />
      <Path d="M19 80 C19 62 30 56 45 56 C60 56 71 62 71 80 Z" fill="#0b3a75" />
      <Polygon points="38.5,56 51.5,56 45,66.5" fill="#2c6fb0" />
      <Rect x="40.5" y="47" width="9" height="9.5" rx="4" fill="#e8b892" />
      <Circle cx="45" cy="37" r="11.5" fill="#f1c6a3" />
      <Path d="M30 31.5 L45 20 L60 31.5 Z" fill="#072748" />
      <Rect x="31.5" y="29.5" width="27" height="4.2" rx="2" fill="#17519c" />
      <Circle cx="45" cy="25.5" r="2.4" fill="#dceafc" />
      <Path d="M53 63 L61.5 66 V71 C61.5 75.5 57.2 78.2 53 80 C48.8 78.2 44.5 75.5 44.5 71 V66 Z" fill="#82b4f6" stroke="#ffffff" strokeWidth="1.4" />
    </Svg>
  );
}

export function SubEventAdminIllustration() {
  return (
    <Svg width={74} height={74} viewBox="0 0 90 90">
      <Circle cx="45" cy="45" r="40" fill="#e6effb" />
      <Rect x="20" y="26" width="44" height="42" rx="6" fill="#ffffff" stroke="#1b5eb5" strokeWidth="2.4" />
      <Path d="M20 33.5 C20 28.5 23 26 27.5 26 H56.5 C61 26 64 28.5 64 33.5 V37.5 H20 Z" fill="#1b5eb5" />
      <Rect x="29.5" y="21" width="4.8" height="8.5" rx="2.4" fill="#072748" />
      <Rect x="49.5" y="21" width="4.8" height="8.5" rx="2.4" fill="#072748" />
      <Rect x="27" y="43.5" width="6.5" height="6.5" rx="1.4" fill="#cfe2fb" />
      <Rect x="38.5" y="43.5" width="6.5" height="6.5" rx="1.4" fill="#cfe2fb" />
      <Rect x="50" y="43.5" width="6.5" height="6.5" rx="1.4" fill="#cfe2fb" />
      <Rect x="27" y="54.5" width="6.5" height="6.5" rx="1.4" fill="#cfe2fb" />
      <Rect x="38.5" y="54.5" width="6.5" height="6.5" rx="1.4" fill="#9bc2f7" />
      <Polygon points="54,58.5 72,49 74.5,69 55,63.5" fill="#1b5eb5" stroke="#072748" strokeWidth="1.8" />
      <Rect x="58.5" y="63.5" width="4.2" height="8.5" rx="1.8" fill="#072748" />
    </Svg>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topBar: {
    backgroundColor: '#072748',
    paddingHorizontal: 20,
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
    height: 200,
    overflow: 'hidden',
  },
  sideBuilding: {
    position: 'absolute',
    bottom: 0,
  },
  sideBuildingLeft: {
    left: 0,
  },
  sideBuildingRight: {
    right: 0,
  },
  groundLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 3,
    backgroundColor: '#d9e5f5',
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
    maxWidth: 1080,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  heroHalo: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  card: {
    position: 'relative',
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#dde7f4',
    paddingHorizontal: 22,
    paddingVertical: 22,
    ...cardShadow,
  },
  cardFill: {
    flex: 1,
  },
  badgePill: {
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
    fontSize: 11,
    fontWeight: '700',
  },
  cardCenterBody: {
    alignItems: 'center',
  },
  illusCircle: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
  },
  cardSub: {
    fontSize: 13.5,
    color: '#4e627a',
    lineHeight: 19,
    marginTop: 6,
    textAlign: 'center',
  },
  cardActions: {
    marginTop: 'auto',
    paddingTop: 18,
    gap: 9,
  },
  portalBtn: {
    minHeight: 45,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  portalBtnNavy: {
    backgroundColor: '#072b59',
  },
  portalBtnOutline: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cddbeb',
  },
  portalBtnText: {
    fontSize: 14.5,
    fontWeight: '700',
  },
});
