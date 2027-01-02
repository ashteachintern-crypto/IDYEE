import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Path, Polygon } from 'react-native-svg';
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import type { AppScreen } from '../types';
import { BrandLockup, Icon, type IconName } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Button } from '../components/UI';

export const ADMIN_NAV: Array<{ screen: AppScreen; icon: IconName; label: string }> = [
  { screen: 'dashboard', icon: 'grid', label: 'Dashboard' },
  { screen: 'profile', icon: 'user', label: 'Profile' },
  { screen: 'subscription', icon: 'crown', label: 'Subscription' },
  { screen: 'help', icon: 'headset', label: 'Help / Support' },
  { screen: 'report', icon: 'chart', label: 'Report' },
  { screen: 'recovery', icon: 'lock', label: 'Password Recovery' },
  { screen: 'subAdmins', icon: 'users', label: 'Sub-Admin' },
];

interface AdminLayoutProps {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

export function AdminLayout({ title, subtitle, actions, children }: AdminLayoutProps) {
  const { width } = useWindowDimensions();
  const isWide = width >= 880;
  const showHeaderLang = width >= 640;
  const { screen, go, goBack, canGoBack, admin, logout, t } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const showBack = screen !== 'dashboard' || canGoBack;

  const initial = (admin?.contact || 'A').slice(0, 1).toUpperCase();

  const renderNavItems = (closeOnPress = false) => (
    <>
      <Text style={styles.navCaption}>{t('WORKSPACE')}</Text>
      {ADMIN_NAV.map((item) => {
        const active = screen === item.screen;
        return (
          <Pressable
            key={item.screen}
            onPress={() => {
              go(item.screen);
              if (closeOnPress) setDrawerOpen(false);
            }}
            style={[styles.navItem, active ? styles.navItemActive : null]}
          >
            <View style={[styles.navIconBox, active ? styles.navIconBoxActive : null]}>
              <Icon name={item.icon} size={17} color={active ? colors.white : '#cfe4fc'} />
            </View>
            <Text style={[styles.navLabel, active ? styles.navLabelActive : null]}>{t(item.label)}</Text>
            {active ? <View style={styles.activeDot} /> : null}
          </Pressable>
        );
      })}
      <View style={styles.sidebarFoot}>
        <Text style={styles.navCaption}>{t('LANGUAGE')}</Text>
        <LanguageSwitcher variant="dark" compact inline={closeOnPress} style={{ marginBottom: 10 }} />
        <View style={styles.secureCard}>
          <Icon name="shield" size={18} color="#7fe3bf" />
          <View style={{ flex: 1 }}>
            <Text style={styles.secureTitle}>{t('Secure access')}</Text>
            <Text style={styles.secureSub}>{t('Live API mode')}</Text>
          </View>
        </View>
        <Button
          title={t('Switch View')}
          variant="ghost"
          small
          icon="logout"
          fullWidth
          textColor={colors.white}
          onPress={() => void logout('welcome')}
          style={styles.switchViewBtn}
        />
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      {/* Topbar */}
      <LinearGradient colors={['#062144', '#0b3972']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.topbar}>
        <View style={styles.topLeft}>
          {!isWide ? (
            <Pressable onPress={() => setDrawerOpen(true)} style={styles.iconBtn}>
              <Icon name="menu" size={20} color={colors.white} />
            </Pressable>
          ) : null}
          <BrandLockup inverted compact />
        </View>
        <View style={styles.topRight}>
          {showHeaderLang ? <LanguageSwitcher variant="dark" compact /> : null}
          <Pressable onPress={() => go('notifications')} style={styles.iconBtn}>
            <Icon name="bell" size={19} color={colors.white} />
          </Pressable>
          <Pressable onPress={() => go('profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>
      </LinearGradient>

      {!showHeaderLang ? (
        <View style={[styles.mobileLangBar, showBack ? styles.mobileLangBarSplit : null]}>
          {showBack ? (
            <Pressable
              onPress={() => goBack('dashboard')}
              style={({ pressed }) => [styles.mobileBackBtn, pressed ? { opacity: 0.8 } : null]}
            >
              <Icon name="back" size={14} color={colors.white} />
              <Text style={styles.mobileBackText}>{t('Back')}</Text>
            </Pressable>
          ) : null}
          <LanguageSwitcher variant="dark" compact />
        </View>
      ) : null}

      <View style={styles.shell}>
        {isWide ? (
          <LinearGradient colors={['#072748', '#093163', '#061d3a']} style={styles.sidebar}>
            <View pointerEvents="none" style={styles.sidebarWave}>
              <Svg width="100%" height="100%" viewBox="0 0 244 160" preserveAspectRatio="none">
                <Path d="M0 70 Q120 120 244 45 L244 160 L0 160 Z" fill="rgba(255,255,255,0.04)" />
                <Path d="M0 105 Q130 145 244 85 L244 160 L0 160 Z" fill="rgba(20,99,201,0.16)" />
              </Svg>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
              {renderNavItems(false)}
            </ScrollView>
          </LinearGradient>
        ) : null}

        <LinearGradient colors={['#ebf3fd', '#f4f8fe', '#e7f0fb']} style={styles.main}>
          <View pointerEvents="none" style={styles.canvasTexture}>
            <Svg width="100%" height="100%" viewBox="0 0 1200 320" preserveAspectRatio="none">
              <Polygon points="540,0 820,0 640,320 360,320" fill="#deebfb" opacity={0.65} />
              <Polygon points="840,0 1200,0 1200,240 690,240" fill="#d3e5fa" opacity={0.55} />
              <Path d="M0 240 Q320 175 720 250 T1200 205 L1200 320 L0 320 Z" fill="#e4effc" opacity={0.5} />
            </Svg>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.mainContent}>
            <View style={styles.pageHead}>
              <View style={{ flex: 1 }}>
                {showHeaderLang && showBack ? (
                  <Button
                    title={t('Back')}
                    icon="back"
                    variant="secondary"
                    small
                    onPress={() => goBack('dashboard')}
                    style={styles.desktopBackBtn}
                  />
                ) : null}
                <Text style={styles.eyebrow}>IDYEE / {t(title).toUpperCase()}</Text>
                <Text style={styles.pageTitle}>{t(title)}</Text>
                {subtitle ? <Text style={styles.pageSub}>{t(subtitle)}</Text> : null}
              </View>
              {actions ? <View style={styles.headActions}>{actions}</View> : null}
            </View>
            {children}
          </ScrollView>
        </LinearGradient>
      </View>

      {/* Mobile slide-over menu */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <View style={styles.drawerBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setDrawerOpen(false)} />
          <LinearGradient colors={['#072748', '#093163', '#061d3a']} style={styles.drawerSheet}>
            <View style={styles.drawerHead}>
              <BrandLockup inverted compact />
              <Pressable onPress={() => setDrawerOpen(false)} style={styles.iconBtn}>
                <Icon name="close" size={18} color={colors.white} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
              {renderNavItems(true)}
            </ScrollView>
          </LinearGradient>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#e9f2fd',
  },
  topbar: {
    height: 62,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.14)',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  topLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  topRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileLangBar: {
    backgroundColor: '#082b57',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: 'flex-end',
  },
  mobileLangBarSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.28)',
  },
  mobileBackText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  desktopBackBtn: {
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: '#1463c9',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.38)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 14,
  },
  shell: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 244,
    borderRightWidth: 1,
    borderRightColor: '#0c3567',
    paddingHorizontal: 12,
    paddingVertical: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  sidebarWave: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 160,
  },
  navCaption: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: 'rgba(205, 224, 246, 0.7)',
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 11,
    marginVertical: 1.5,
  },
  navItemActive: {
    backgroundColor: '#1360c4',
    borderWidth: 1,
    borderColor: 'rgba(147, 197, 253, 0.35)',
  },
  navIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIconBoxActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  navLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: 'rgba(232, 242, 253, 0.86)',
    flex: 1,
  },
  navLabelActive: {
    color: colors.white,
    fontWeight: '700',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.white,
  },
  sidebarFoot: {
    marginTop: 'auto',
    paddingTop: 10,
  },
  secureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 14,
    padding: 12,
  },
  secureTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  secureSub: {
    fontSize: 10,
    color: 'rgba(205, 224, 246, 0.78)',
  },
  switchViewBtn: {
    marginTop: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  main: {
    flex: 1,
    position: 'relative',
  },
  canvasTexture: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 280,
  },
  mainContent: {
    padding: 18,
    paddingBottom: 40,
    maxWidth: 1360,
    width: '100%',
    alignSelf: 'center',
  },
  pageHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  eyebrow: {
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: '#4c6d94',
    marginBottom: 4,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.navy,
  },
  pageSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
  },
  headActions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  drawerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(7, 24, 48, 0.5)',
    flexDirection: 'row',
  },
  drawerSheet: {
    width: 280,
    height: '100%',
    padding: 16,
    zIndex: 2,
  },
  drawerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.16)',
    marginBottom: 6,
  },
});
