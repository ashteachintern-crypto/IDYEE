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
import { useApp } from '../context/AppContext';
import { colors } from '../theme';
import type { AppScreen } from '../types';
import { BrandLockup, Icon, type IconName } from '../components/Icon';
import { Button } from '../components/UI';

const ADMIN_NAV: Array<{ screen: AppScreen; icon: IconName; label: string }> = [
  { screen: 'dashboard', icon: 'grid', label: 'Dashboard' },
  { screen: 'entries', icon: 'table', label: 'All Entries' },
  { screen: 'profile', icon: 'user', label: 'Profile' },
  { screen: 'subscription', icon: 'crown', label: 'Subscription' },
  { screen: 'help', icon: 'headset', label: 'Help / Support' },
  { screen: 'report', icon: 'chart', label: 'Report' },
  { screen: 'recovery', icon: 'lock', label: 'Password Recovery' },
  { screen: 'notifications', icon: 'bell', label: 'Notification' },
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
  const { screen, go, admin, logout, mode } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const initial = (admin?.contact || 'A').slice(0, 1).toUpperCase();

  const renderNavItems = (closeOnPress = false) => (
    <>
      <Text style={styles.navCaption}>WORKSPACE</Text>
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
            <View style={[styles.navIconBox, active ? { backgroundColor: colors.purple } : null]}>
              <Icon name={item.icon} size={17} color={active ? colors.white : colors.purple} />
            </View>
            <Text style={[styles.navLabel, active ? styles.navLabelActive : null]}>{item.label}</Text>
            {active ? <View style={styles.activeDot} /> : null}
          </Pressable>
        );
      })}
      <View style={styles.sidebarFoot}>
        <View style={styles.secureCard}>
          <Icon name="shield" size={18} color={colors.purple} />
          <View style={{ flex: 1 }}>
            <Text style={styles.secureTitle}>Secure access</Text>
            <Text style={styles.secureSub}>
              {mode === 'live' ? 'PostgreSQL connected' : 'Offline demo workspace'}
            </Text>
          </View>
        </View>
        <Button
          title="Switch View"
          variant="ghost"
          small
          icon="logout"
          fullWidth
          onPress={() => void logout('welcome')}
          style={{ marginTop: 10 }}
        />
      </View>
    </>
  );

  return (
    <View style={styles.root}>
      {/* Topbar */}
      <View style={styles.topbar}>
        <View style={styles.topLeft}>
          {!isWide ? (
            <Pressable onPress={() => setDrawerOpen(true)} style={styles.iconBtn}>
              <Icon name="menu" size={20} color={colors.navy} />
            </Pressable>
          ) : null}
          <BrandLockup compact />
        </View>
        <View style={styles.topRight}>
          <Pressable onPress={() => go('notifications')} style={styles.iconBtn}>
            <Icon name="bell" size={19} color={colors.purpleMid} />
          </Pressable>
          <Pressable onPress={() => go('profile')} style={styles.avatar}>
            <Text style={styles.avatarText}>{initial}</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.shell}>
        {isWide ? (
          <View style={styles.sidebar}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
              {renderNavItems(false)}
            </ScrollView>
          </View>
        ) : null}

        <ScrollView style={styles.main} contentContainerStyle={styles.mainContent}>
          <View style={styles.pageHead}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>IDYEE / {title.toUpperCase()}</Text>
              <Text style={styles.pageTitle}>{title}</Text>
              {subtitle ? <Text style={styles.pageSub}>{subtitle}</Text> : null}
            </View>
            {actions ? <View style={styles.headActions}>{actions}</View> : null}
          </View>
          {children}
        </ScrollView>
      </View>

      {/* Mobile slide-over menu */}
      <Modal visible={drawerOpen} transparent animationType="fade" onRequestClose={() => setDrawerOpen(false)}>
        <Pressable style={styles.drawerBackdrop} onPress={() => setDrawerOpen(false)}>
          <Pressable style={styles.drawerSheet} onPress={() => {}}>
            <View style={styles.drawerHead}>
              <BrandLockup compact />
              <Pressable onPress={() => setDrawerOpen(false)} style={styles.iconBtn}>
                <Icon name="close" size={18} color={colors.navy} />
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>{renderNavItems(true)}</ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  topbar: {
    height: 62,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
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
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.purpleMid,
    fontWeight: '800',
    fontSize: 14,
  },
  shell: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: 244,
    backgroundColor: colors.surface,
    borderRightWidth: 1,
    borderRightColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  navCaption: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.subtle,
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
    marginVertical: 1,
  },
  navItemActive: {
    backgroundColor: colors.lavender,
  },
  navIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#f1eeff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: '#625e79',
    flex: 1,
  },
  navLabelActive: {
    color: colors.purpleMid,
    fontWeight: '700',
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 99,
    backgroundColor: colors.purple,
  },
  sidebarFoot: {
    marginTop: 'auto',
    paddingTop: 10,
  },
  secureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.lavenderSoft,
    borderWidth: 1,
    borderColor: '#efecff',
    borderRadius: 14,
    padding: 12,
  },
  secureTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  secureSub: {
    fontSize: 10,
    color: colors.subtle,
  },
  main: {
    flex: 1,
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
    color: colors.subtle,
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
    backgroundColor: 'rgba(12, 8, 36, 0.45)',
    flexDirection: 'row',
  },
  drawerSheet: {
    width: 280,
    backgroundColor: colors.surface,
    height: '100%',
    padding: 16,
  },
  drawerHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginBottom: 6,
  },
});
