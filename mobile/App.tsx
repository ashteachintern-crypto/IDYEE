import React from 'react';
import { ActivityIndicator, StyleSheet, useWindowDimensions, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AppProvider, useApp } from './src/context/AppContext';
import { colors } from './src/theme';
import { ToastBanner } from './src/components/UI';
import {
  AdminChoicesScreen,
  AdminLoginScreen,
  AdminRegisterScreen,
  EventAdminLoginScreen,
  IndividualLoginScreen,
  RecoveryScreen,
  SubAdminLoginScreen,
} from './src/screens/AuthScreens';
import { WelcomeScreen } from './src/screens/WelcomeScreen';
import { AdminDashboardScreen } from './src/screens/AdminDashboardScreen';
import {
  EntriesScreen,
  HelpScreen,
  NotificationsScreen,
  ProfileScreen,
  ReportScreen,
  SubAdminsScreen,
  SubscriptionScreen,
} from './src/screens/AdminExtraScreens';
import { EventManageScreen } from './src/screens/EventManageScreen';
import { EventRequestsScreen } from './src/screens/EventRequestsScreen';
import { SubGateDashboardScreen } from './src/screens/SubGateDashboardScreen';
import { IndividualAppScreen } from './src/screens/IndividualAppScreen';

function Router() {
  const { booting, screen, toastMessage } = useApp();
  const { width } = useWindowDimensions();
  const isDesktopPortal =
    (screen === 'welcome' && width >= 760) || (screen === 'adminChoices' && width >= 920);

  if (booting) {
    return (
      <View style={styles.boot}>
        <ActivityIndicator size="large" color={colors.purple} />
      </View>
    );
  }

  let view: React.ReactNode;
  switch (screen) {
    case 'welcome':
      view = <WelcomeScreen />;
      break;
    case 'adminChoices':
      view = <AdminChoicesScreen />;
      break;
    case 'adminRegister':
      view = <AdminRegisterScreen />;
      break;
    case 'adminLogin':
      view = <AdminLoginScreen />;
      break;
    case 'subAdminLogin':
      view = <SubAdminLoginScreen />;
      break;
    case 'eventAdminLogin':
      view = <EventAdminLoginScreen />;
      break;
    case 'recovery':
      view = <RecoveryScreen />;
      break;
    case 'individualLogin':
      view = <IndividualLoginScreen />;
      break;
    case 'dashboard':
      view = <AdminDashboardScreen />;
      break;
    case 'entries':
      view = <EntriesScreen />;
      break;
    case 'eventManage':
      view = <EventManageScreen isSubAdmin={false} />;
      break;
    case 'eventRequests':
      view = <EventRequestsScreen />;
      break;
    case 'subAdmins':
      view = <SubAdminsScreen />;
      break;
    case 'report':
      view = <ReportScreen />;
      break;
    case 'profile':
      view = <ProfileScreen />;
      break;
    case 'subscription':
      view = <SubscriptionScreen />;
      break;
    case 'help':
      view = <HelpScreen />;
      break;
    case 'notifications':
      view = <NotificationsScreen />;
      break;
    case 'subGateDashboard':
      view = <SubGateDashboardScreen />;
      break;
    case 'subEventDashboard':
      view = <EventManageScreen isSubAdmin />;
      break;
    case 'individualHome':
      view = <IndividualAppScreen />;
      break;
    default:
      view = <WelcomeScreen />;
  }

  return (
    <SafeAreaView style={[styles.safe, isDesktopPortal && styles.welcomeSafe]} edges={['top', 'left', 'right']}>
      <StatusBar style={isDesktopPortal ? 'light' : 'dark'} />
      <View style={styles.flex}>{view}</View>
      <ToastBanner message={toastMessage} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Router />
      </AppProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  welcomeSafe: {
    backgroundColor: '#112d4d',
  },
  flex: {
    flex: 1,
  },
  boot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
