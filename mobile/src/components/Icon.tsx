import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { colors } from '../theme';

export type IconName =
  | 'grid'
  | 'user'
  | 'userPlus'
  | 'users'
  | 'crown'
  | 'headset'
  | 'chart'
  | 'lock'
  | 'bell'
  | 'scan'
  | 'pin'
  | 'building'
  | 'arrow'
  | 'back'
  | 'calendar'
  | 'activity'
  | 'door'
  | 'download'
  | 'refresh'
  | 'plus'
  | 'filter'
  | 'clock'
  | 'ticket'
  | 'qr'
  | 'login'
  | 'logout'
  | 'home'
  | 'menu'
  | 'shield'
  | 'edit'
  | 'search'
  | 'table'
  | 'close'
  | 'check'
  | 'trash'
  | 'camera'
  | 'share'
  | 'eye'
  | 'eyeOff'
  | 'help'
  | 'globe'
  | 'chevronDown';

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

export function Icon({ name, size = 20, color = colors.purple, strokeWidth = 1.9 }: IconProps) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

  const renderShape = () => {
    switch (name) {
      case 'grid':
        return (
          <>
            <Rect x="3" y="3" width="7" height="7" rx="1.5" {...p} />
            <Rect x="14" y="3" width="7" height="7" rx="1.5" {...p} />
            <Rect x="3" y="14" width="7" height="7" rx="1.5" {...p} />
            <Rect x="14" y="14" width="7" height="7" rx="1.5" {...p} />
          </>
        );
      case 'user':
        return (
          <>
            <Circle cx="12" cy="8" r="4" {...p} />
            <Path d="M4 21a8 8 0 0 1 16 0" {...p} />
          </>
        );
      case 'userPlus':
        return (
          <>
            <Circle cx="9" cy="8" r="3.8" {...p} />
            <Path d="M3 20a6.5 6.5 0 0 1 12 0" {...p} />
            <Path d="M18 8v6M15 11h6" {...p} />
          </>
        );
      case 'users':
        return (
          <>
            <Path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" {...p} />
            <Circle cx="10" cy="7" r="4" {...p} />
            <Path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" {...p} />
          </>
        );
      case 'crown':
        return (
          <>
            <Path d="m2 8 5 4 5-8 5 8 5-4-2 12H4L2 8Z" {...p} />
            <Path d="M4 20h16" {...p} />
          </>
        );
      case 'headset':
        return (
          <>
            <Path d="M3 13v-2a9 9 0 0 1 18 0v2" {...p} />
            <Path d="M3 13h4v7H5a2 2 0 0 1-2-2v-5Zm18 0h-4v7h2a2 2 0 0 0 2-2v-5Z" {...p} />
          </>
        );
      case 'chart':
        return (
          <>
            <Path d="M3 3v18h18" {...p} />
            <Path d="m7 14 4-4 3 3 6-7" {...p} />
          </>
        );
      case 'lock':
        return (
          <>
            <Rect x="4" y="10" width="16" height="11" rx="2" {...p} />
            <Path d="M8 10V7a4 4 0 1 1 8 0v3" {...p} />
          </>
        );
      case 'bell':
        return (
          <>
            <Path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" {...p} />
            <Path d="M10 21h4" {...p} />
          </>
        );
      case 'scan':
        return (
          <>
            <Path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" {...p} />
            <Path
              d="M8 8h3v3H8zM14 8h2v2h-2zM17 8h1v1h-1zM14 11h2v1h-2zM8 14h2v2H8zM11 13h1v2h-1zM13 13h2v2h-2zM16 14h2v2h-2zM13 17h2v1h-2zM17 17h1v1h-1z"
              fill={color}
              stroke="none"
            />
          </>
        );
      case 'pin':
        return (
          <>
            <Path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" {...p} />
            <Circle cx="12" cy="10" r="2.5" {...p} />
          </>
        );
      case 'building':
        return <Path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M8 9h1m6 0h1M8 12h1m6 0h1" {...p} />;
      case 'arrow':
        return <Path d="M5 12h14M13 6l6 6-6 6" {...p} />;
      case 'back':
        return <Path d="M19 12H5M11 18l-6-6 6-6" {...p} />;
      case 'calendar':
        return (
          <>
            <Rect x="3" y="5" width="18" height="16" rx="2" {...p} />
            <Path d="M16 3v4M8 3v4M3 10h18" {...p} />
          </>
        );
      case 'activity':
        return <Path d="M3 12h4l3-8 4 16 3-8h4" {...p} />;
      case 'door':
        return <Path d="M5 21V3h14v18M9 21v-3h6v3M15 11h.01" {...p} />;
      case 'download':
        return <Path d="M12 3v12m-5-5 5 5 5-5M4 21h16" {...p} />;
      case 'refresh':
        return (
          <>
            <Path d="M20 7v5h-5M4 17v-5h5" {...p} />
            <Path d="M5.5 9A7 7 0 0 1 18 6l2 1M4 17l2 1a7 7 0 0 0 12.5-3" {...p} />
          </>
        );
      case 'plus':
        return <Path d="M12 5v14M5 12h14" {...p} />;
      case 'filter':
        return <Path d="M4 5h16l-6 7v6l-4 2v-8L4 5Z" {...p} />;
      case 'clock':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...p} />
            <Path d="M12 7v5l3 2" {...p} />
          </>
        );
      case 'ticket':
        return (
          <>
            <Path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3v4Z" {...p} />
            <Path d="M13 4v2m0 3v2m0 3v2" {...p} />
          </>
        );
      case 'qr':
        return (
          <>
            <Rect x="3" y="3" width="7" height="7" rx="1" {...p} />
            <Rect x="14" y="3" width="7" height="7" rx="1" {...p} />
            <Rect x="3" y="14" width="7" height="7" rx="1" {...p} />
            <Path d="M14 14h3v3h-3zM20 14v2m-3 3h4v2h-4" {...p} />
          </>
        );
      case 'login':
        return (
          <>
            <Path d="M10 17l5-5-5-5M15 12H3" {...p} />
            <Path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" {...p} />
          </>
        );
      case 'logout':
        return (
          <>
            <Path d="M14 17l5-5-5-5M19 12H7" {...p} />
            <Path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h7" {...p} />
          </>
        );
      case 'home':
        return <Path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" {...p} />;
      case 'menu':
        return <Path d="M4 6h16M4 12h16M4 18h16" {...p} />;
      case 'shield':
        return (
          <>
            <Path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" {...p} />
            <Path d="m9 12 2 2 4-4" {...p} />
          </>
        );
      case 'edit':
        return <Path d="m15 5 4 4M4 20l4-.8L19 8a2.8 2.8 0 0 0-4-4L4 15l-1 5Z" {...p} />;
      case 'search':
        return (
          <>
            <Circle cx="11" cy="11" r="7" {...p} />
            <Path d="m20 20-3.5-3.5" {...p} />
          </>
        );
      case 'table':
        return (
          <>
            <Rect x="3" y="4" width="18" height="16" rx="2" {...p} />
            <Path d="M3 10h18M9 10v10" {...p} />
          </>
        );
      case 'close':
        return <Path d="M18 6 6 18M6 6l12 12" {...p} />;
      case 'check':
        return <Path d="m5 12 5 5L20 7" {...p} />;
      case 'trash':
        return <Path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" {...p} />;
      case 'camera':
        return (
          <>
            <Path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8Z" {...p} />
            <Circle cx="12" cy="13" r="3.5" {...p} />
          </>
        );
      case 'share':
        return (
          <>
            <Circle cx="18" cy="5" r="3" {...p} />
            <Circle cx="6" cy="12" r="3" {...p} />
            <Circle cx="18" cy="19" r="3" {...p} />
            <Path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" {...p} />
          </>
        );
      case 'eye':
        return (
          <>
            <Path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" {...p} />
            <Circle cx="12" cy="12" r="3" {...p} />
          </>
        );
      case 'eyeOff':
        return (
          <>
            <Path d="m3 3 18 18" {...p} />
            <Path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c6.4 0 10 6 10 6a17.3 17.3 0 0 1-3.1 3.8M6.2 6.2C3.6 7.8 2 12 2 12s3.6 6 10 6c1.5 0 2.9-.3 4.1-.9M9.9 9.9a3 3 0 0 0 4.2 4.2" {...p} />
          </>
        );
      case 'help':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...p} />
            <Path d="M9.5 9a2.5 2.5 0 0 1 4.9.7c0 1.8-2.4 2.2-2.4 3.8M12 17h.01" {...p} />
          </>
        );
      case 'globe':
        return (
          <>
            <Circle cx="12" cy="12" r="9" {...p} />
            <Path d="M3 12h18" {...p} />
            <Path d="M12 3a4.2 9 0 0 1 0 18" {...p} />
            <Path d="M12 3a4.2 9 0 0 0 0 18" {...p} />
          </>
        );
      case 'chevronDown':
        return <Path d="m6 9 6 6 6-6" {...p} />;
    }
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {renderShape()}
    </Svg>
  );
}

interface BrandLockupProps {
  inverted?: boolean;
  compact?: boolean;
  showTagline?: boolean;
}

export function BrandLockup({ inverted = false, compact = false, showTagline = false }: BrandLockupProps) {
  const badgeSize = compact ? 32 : 38;
  return (
    <View>
      <View style={styles.brandRow}>
        <View
          style={[
            styles.brandBadge,
            {
              width: badgeSize,
              height: badgeSize,
              backgroundColor: inverted ? 'rgba(255,255,255,0.22)' : colors.purple,
            },
          ]}
        >
          <Text style={[styles.brandBadgeText, { fontSize: compact ? 13 : 15 }]}>ID</Text>
        </View>
        <Text
          style={[
            styles.brandWord,
            {
              fontSize: compact ? 18 : 21,
              color: inverted ? colors.white : colors.navy,
            },
          ]}
        >
          IDY<Text style={{ color: inverted ? '#9ef2cf' : colors.purple }}>EE</Text>
        </Text>
      </View>
      {showTagline ? (
        <Text style={[styles.tagline, { color: inverted ? 'rgba(255,255,255,0.78)' : colors.subtle }]}>
          SMART ENTRY
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  brandBadge: {
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandBadgeText: {
    color: colors.white,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  brandWord: {
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  tagline: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.6,
    marginTop: 5,
    marginLeft: 47,
  },
});
