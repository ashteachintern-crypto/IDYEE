import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { LinearGradient } from 'expo-linear-gradient';
import { Icon } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Button, Field, ModalSheet, NoticeBox } from '../components/UI';
import {
  AdminCardIllustration,
  CityBackdrop,
  EntryLogo,
  GateHeroIllustration,
  IndividualCardIllustration,
} from '../components/WelcomeArtwork';
import {
  AdminCardIllustration as MobileAdminCardIllustration,
  GateHeroIllustration as MobileGateHeroIllustration,
  IndividualCardIllustration as MobileIndividualCardIllustration,
  PortalButton,
  PortalPageShell,
  PortalRoleCard,
} from '../components/PortalArtwork';
import { useApp } from '../context/AppContext';
import { cardShadow, colors } from '../theme';

export function WelcomeScreen() {
  const { go, apiUrl, setApiUrl, toast, language, t } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(apiUrl);
  const [fontsLoaded] = useFonts({ DMSans_500Medium, DMSans_700Bold });
  const { width, height } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const { wide, size, styles, artHeight } = useMemo(
    () => welcomeLayout(width, height - top - bottom, fontsLoaded && language === 'en'),
    [width, height, top, bottom, fontsLoaded, language],
  );

  const openApiSettings = () => {
    setUrlDraft(apiUrl);
    setSettingsOpen(true);
  };

  const settingsModal = (
    <ModalSheet visible={settingsOpen} title={t('Live API Connection')} onClose={() => setSettingsOpen(false)}>
      <NoticeBox text={t('IDYEE uses the live API for sign-in and app data.')} />
      <Field
        label={t('Express API Base URL')}
        value={urlDraft}
        onChangeText={setUrlDraft}
        placeholder="http://10.0.2.2:4000/api"
        autoCapitalize="none"
      />
      <Button
        title={t('Save API URL')}
        variant="ghost"
        fullWidth
        onPress={async () => {
          await setApiUrl(urlDraft);
          toast('API URL saved');
          setSettingsOpen(false);
        }}
        style={{ marginTop: 8 }}
      />
    </ModalSheet>
  );

  if (!wide) {
    return (
      <>
        <PortalPageShell onSecurityPress={openApiSettings}>
          <View style={mobileStyles.hero}>
            <MobileGateHeroIllustration />
            {language === 'en' ? (
              <Text style={mobileStyles.heading}>
                {t('Welcome to')} <Text style={mobileStyles.headingAccent}>IDYEE</Text>
              </Text>
            ) : (
              <Text style={mobileStyles.heading}>
                <Text style={mobileStyles.headingAccent}>IDYEE</Text>{' '}
                {language === 'hi' ? 'में आपका स्वागत है' : 'मध्ये आपले स्वागत आहे'}
              </Text>
            )}
            <Text style={mobileStyles.subheading}>{t('Please select your access type to continue.')}</Text>
          </View>

          <View style={mobileStyles.cardsWrap}>
            <PortalRoleCard
              title={t('Individual')}
              subtitle={t('Visitors, Students, Delivery & Courier Services.')}
              illustration={<MobileIndividualCardIllustration />}
            >
              <PortalButton title={t('Continue')} onPress={() => go('individualLogin')} />
            </PortalRoleCard>

            <PortalRoleCard
              title={t('Admin')}
              subtitle={t('Residential, Commercial & College/Institute.')}
              illustration={<MobileAdminCardIllustration />}
            >
              <PortalButton title={t('Continue')} onPress={() => go('adminChoices')} />
            </PortalRoleCard>
          </View>
        </PortalPageShell>
        {settingsModal}
      </>
    );
  }

  const tagline = <Text style={styles.tagline}>{t('Secure • Simple • Smart')}</Text>;
  const roles = [
    {
      screen: 'individualLogin',
      title: t('Individual Registration'),
      description: t('For Delivery Boys, Couriers, Parcel Services etc.'),
      illustration: <IndividualCardIllustration height={artHeight} />,
      textWidth: size(330, 204),
    },
    {
      screen: 'adminChoices',
      title: t('Admin Registration'),
      description: t('For Building, College, Office etc.'),
      illustration: <AdminCardIllustration height={artHeight} />,
      textWidth: size(266, 158),
    },
  ] as const;

  return (
    <LinearGradient colors={['#f9fbff', '#f9fbff', '#eff5fd']} locations={[0, 0.61, 1]} style={styles.root}>
      <View pointerEvents="none" style={styles.skyline}>
        <CityBackdrop />
      </View>
      <View style={styles.header}>
        <EntryLogo width={size(68, width < 350 ? 34 : 40)} />
        <View style={styles.brand}>
          <Text style={styles.brandName}>{t('IDYEE')}</Text>
          {!wide && tagline}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('Live API Connection')}
          onPress={openApiSettings}
          style={({ pressed }) => [styles.security, pressed && styles.pressed]}
        >
          <Icon name="shield" size={size(54, 31)} color={colors.white} strokeWidth={1.7} />
          {wide && <View style={styles.divider} />}
          {wide && tagline}
        </Pressable>
      </View>

      <ScrollView
        style={{ marginBottom: bottom }}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <GateHeroIllustration width={size(200, artHeight + 8)} />
        <Text accessibilityRole="header" style={styles.heading}>{t('Welcome to IDYEE')}</Text>
        <Text style={styles.prompt}>{t('Please select your registration type to continue')}</Text>
        <View style={styles.cards}>
          {roles.map(({ screen, title, description, illustration, textWidth }) => (
            <View key={screen} style={styles.card}>
              <View style={styles.cardBody}>
                <View style={styles.illustration}>{illustration}</View>
                <View style={styles.copy}>
                  <Text style={styles.cardTitle}>{title}</Text>
                  <Text style={[styles.description, { maxWidth: textWidth }]}>{description}</Text>
                </View>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${t('Continue')} – ${title}`}
                onPress={() => go(screen)}
                style={({ pressed }) => [styles.button, pressed && styles.pressed]}
              >
                <Text style={styles.buttonLabel}>{t('Continue')}</Text>
                <Icon name="arrow" size={size(40, 25)} color={colors.white} strokeWidth={1.75} />
              </Pressable>
            </View>
          ))}
        </View>
        <LanguageSwitcher large style={styles.language} />
      </ScrollView>

      {settingsModal}
    </LinearGradient>
  );
}

function welcomeLayout(width: number, height: number, useBrandFont: boolean) {
  const wide = width >= 760;
  const compact = !wide && height < 780;
  const narrow = width < 350;
  // Fit the 1536 × 1024 composition to the viewport, keeping phone text and touch targets readable.
  const scale = Math.min(1.1, Math.max(0.65, Math.min(width / 1536, height / 1024)));
  const size = (desktop: number, phone: number) => wide ? Math.round(desktop * scale) : phone;
  const phoneArtHeight = Math.min(100, Math.max(60, Math.round((height - 600) / 3)));
  const artHeight = size(172, narrow && compact ? 52 : phoneArtHeight);
  const bold = useBrandFont ? { fontFamily: 'DMSans_700Bold' } : { fontWeight: '700' as const };
  const medium = useBrandFont ? { fontFamily: 'DMSans_500Medium' } : { fontWeight: '500' as const };

  const styles = StyleSheet.create({
    root: { flex: 1 },
    skyline: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: wide ? '12%' : undefined,
      top: wide ? undefined : 116,
      height: wide ? '57%' : 248,
      opacity: wide ? 1 : 0.75,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#112d4d',
      minHeight: size(107, compact ? 60 : 66),
      paddingVertical: 6,
      paddingLeft: size(48, 18),
      paddingRight: size(38, 12),
      gap: size(28, 12),
    },
    brand: { flex: 1 },
    brandName: {
      ...bold,
      color: colors.white,
      fontSize: size(35, 18),
      letterSpacing: 0.8,
    },
    security: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 44,
      minWidth: 44,
      gap: size(23, 0),
    },
    divider: { width: 1.5, height: size(46, 0), backgroundColor: '#e2ebf8' },
    tagline: {
      ...medium,
      color: colors.white,
      fontSize: size(20, 12),
    },
    content: {
      flexGrow: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingTop: size(12, 58),
      paddingBottom: size(36, 24),
    },
    heading: {
      ...bold,
      textAlign: 'center',
      fontSize: size(43, compact ? 22 : 24),
      lineHeight: size(53, compact ? 27 : 29),
      letterSpacing: -0.5,
      color: '#0b2241',
      maxWidth: width >= 480 ? '100%' : 252,
      marginTop: size(7, 6),
    },
    prompt: {
      ...medium,
      textAlign: 'center',
      fontSize: size(28, compact ? 14 : 15),
      lineHeight: size(38, 19),
      color: '#405168',
      maxWidth: width >= 480 ? '100%' : 226,
      marginTop: size(6, 4),
      marginBottom: size(39, 14),
    },
    cards: {
      width: '100%',
      maxWidth: size(1072, 460),
      flexDirection: wide ? 'row' : 'column',
      gap: size(40, 14),
    },
    card: {
      ...cardShadow,
      flex: wide ? 1 : undefined,
      paddingTop: size(19, narrow ? 8 : 12),
      paddingHorizontal: size(41, compact ? 12 : 20),
      paddingBottom: size(29, narrow ? 10 : 14),
      borderWidth: 1.5,
      borderColor: '#e0eaf6',
      borderRadius: size(25, 18),
      backgroundColor: colors.white,
    },
    cardBody: {
      flexDirection: compact ? 'row' : 'column',
      alignItems: 'center',
      gap: size(19, compact ? 10 : 7),
      marginBottom: size(18, 10),
    },
    illustration: {
      width: compact ? Math.ceil(artHeight * 1.38) : undefined,
      alignItems: 'center',
    },
    copy: {
      flex: compact ? 1 : undefined,
      alignItems: compact ? 'flex-start' : 'center',
    },
    cardTitle: {
      ...bold,
      color: '#0b203f',
      textAlign: compact ? 'left' : 'center',
      fontSize: size(32, compact ? (narrow ? 15 : 17) : 19),
      lineHeight: size(42, compact ? 22 : 25),
    },
    description: {
      ...medium,
      textAlign: compact ? 'left' : 'center',
      fontSize: size(23, compact ? 13 : 14),
      lineHeight: size(30, 18),
      color: '#23334a',
      marginTop: size(12, 4),
    },
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'stretch',
      minHeight: size(73, 46),
      marginTop: 'auto',
      gap: size(17, 10),
      borderRadius: size(18, 12),
      backgroundColor: '#093d75',
    },
    buttonLabel: {
      ...medium,
      fontSize: size(25, 16),
      color: colors.white,
    },
    pressed: { opacity: 0.82 },
    language: {
      position: 'absolute',
      top: size(22, 10),
      right: size(38, 14),
      zIndex: 10,
    },
  });
  return { wide, size, styles, artHeight };
}

const mobileStyles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    marginBottom: 22,
    maxWidth: 540,
    width: '100%',
  },
  heading: {
    fontSize: 31,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginTop: 4,
  },
  headingAccent: {
    color: '#0f50a6',
  },
  subheading: {
    fontSize: 15,
    color: '#4e627a',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 21,
  },
  cardsWrap: {
    width: '100%',
    maxWidth: 540,
    gap: 16,
  },
});
