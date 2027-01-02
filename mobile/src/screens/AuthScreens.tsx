import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useApp } from '../context/AppContext';
import { cardShadow, colors, ORG_TYPES, radius } from '../theme';
import { BrandLockup, Icon } from '../components/Icon';
import { Button, Card, Field, ModalSheet, NoticeBox, SelectField } from '../components/UI';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import {
  AdminAccessHeroIllustration,
  AdminCardIllustration,
  GateHeroIllustration,
  IndividualCardIllustration,
  MainAdminIllustration,
  PortalButton,
  PortalPageShell,
  PortalRoleCard,
  SubAdminIllustration,
  SubEventAdminIllustration,
} from '../components/PortalArtwork';
import { LocationMapPicker } from '../components/LocationMapPicker';
import { PhoneOtpVerification } from '../components/PhoneOtpVerification';
import { LIVE_LOGIN_CREDENTIALS, TEST_INDIVIDUAL, TEST_PREFILL_ENABLED } from '../testPrefill';

export function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const { go, apiUrl, setApiUrl, toast, language, t } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(apiUrl);

  return (
    <PortalPageShell
      centerDesktopContent={isWide}
      onSecurityPress={() => {
        setUrlDraft(apiUrl);
        setSettingsOpen(true);
      }}
    >
      <View style={[styles.portalHero, isWide ? styles.portalHeroDesktop : null]}>
        <GateHeroIllustration size={isWide ? 114 : 94} />
        {language === 'en' ? (
          <Text style={[styles.portalHeading, isWide ? styles.portalHeadingDesktop : null]}>
            {t('Welcome to')}{' '}
            <Text style={isWide ? styles.portalHeadingDesktopAccent : styles.portalHeadingAccent}>IDYEE</Text>
          </Text>
        ) : (
          <Text style={[styles.portalHeading, isWide ? styles.portalHeadingDesktop : null]}>
            <Text style={isWide ? styles.portalHeadingDesktopAccent : styles.portalHeadingAccent}>IDYEE</Text>{' '}
            {language === 'hi' ? 'में आपका स्वागत है' : 'मध्ये आपले स्वागत आहे'}
          </Text>
        )}
        <Text style={[styles.portalSubheading, isWide ? styles.portalSubheadingDesktop : null]}>
          {t('Please select your access type to continue.')}
        </Text>
      </View>

      <View style={[styles.portalCardsWrap, isWide ? styles.portalCardsWide : null]}>
        <View style={isWide ? styles.portalCardCol : null}>
          <PortalRoleCard
            title={t('Individual')}
            subtitle={t('Visitors, Students, Delivery & Courier Services.')}
            illustration={<IndividualCardIllustration size={isWide ? 114 : 80} />}
            desktopCentered={isWide}
            fullHeight={isWide}
          >
            <PortalButton title={t('Continue')} desktopCompact={isWide} onPress={() => go('individualLogin')} />
          </PortalRoleCard>
        </View>

        <View style={isWide ? styles.portalCardCol : null}>
          <PortalRoleCard
            title={t('Admin')}
            subtitle={t('Residential, Commercial & College/Institute.')}
            illustration={<AdminCardIllustration size={isWide ? 114 : 80} />}
            desktopCentered={isWide}
            fullHeight={isWide}
          >
            <PortalButton title={t('Continue')} desktopCompact={isWide} onPress={() => go('adminChoices')} />
          </PortalRoleCard>
        </View>
      </View>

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
    </PortalPageShell>
  );
}

export function AdminChoicesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 920;
  const { go, goBack, t } = useApp();

  return (
    <PortalPageShell
      topLeftSlot={(
        <Pressable
          onPress={() => goBack('welcome')}
          style={({ pressed }) => [styles.portalBackBtn, pressed ? { opacity: 0.75 } : null]}
        >
          <Icon name="back" size={16} color={colors.navy} />
          <Text style={styles.portalBackText}>{t('Back')}</Text>
        </Pressable>
      )}
    >
      <View style={styles.portalHero}>
        <AdminAccessHeroIllustration />
        <Text style={styles.portalHeading}>{t('Select your access')}</Text>
        <Text style={styles.portalSubheading}>{t('Choose the type of admin access you want to continue with.')}</Text>
      </View>

      <View style={[styles.portalCardsWrap, isWide ? styles.adminCardsWide : null]}>
        <View style={isWide ? styles.portalCardCol : null}>
          <PortalRoleCard
            title={t('Main Admin')}
            subtitle={t('Manage your organization, gates, users and reports.')}
            illustration={<MainAdminIllustration />}
            cornerTone="blue"
            badgeText={t('Primary')}
            desktopCentered={isWide}
            fullHeight={isWide}
          >
            <PortalButton
              title={t('Create admin account')}
              leftIcon="userPlus"
              desktopCompact={isWide}
              onPress={() => go('adminRegister')}
            />
            <PortalButton
              title={t('Existing admin login')}
              variant="outline"
              leftIcon="login"
              showArrow={false}
              desktopCompact={isWide}
              onPress={() => go('adminLogin')}
            />
          </PortalRoleCard>
        </View>

        <View style={isWide ? styles.portalCardCol : null}>
          <PortalRoleCard
            title={t('Sub-Admin')}
            subtitle={t('Sub-Admin watchman or guard to verify QR passes and log entries.')}
            illustration={<SubAdminIllustration />}
            cornerTone="mint"
            desktopCentered={isWide}
            fullHeight={isWide}
          >
            <PortalButton
              title={t('Sub Admin login')}
              leftIcon="users"
              desktopCompact={isWide}
              onPress={() => go('subAdminLogin')}
            />
          </PortalRoleCard>
        </View>

        <View style={isWide ? styles.portalCardCol : null}>
          <PortalRoleCard
            title={t('Sub Event Admin')}
            subtitle={t('Manage assigned college fest registrations and participant access.')}
            illustration={<SubEventAdminIllustration />}
            cornerTone="lavender"
            desktopCentered={isWide}
            fullHeight={isWide}
          >
            <PortalButton
              title={t('Event admin login')}
              leftIcon="users"
              desktopCompact={isWide}
              onPress={() => go('eventAdminLogin')}
            />
          </PortalRoleCard>
        </View>
      </View>
    </PortalPageShell>
  );
}

function RegisterSection({
  icon,
  title,
  zIndex,
  children,
}: {
  icon: React.ComponentProps<typeof Icon>['name'];
  title: string;
  zIndex?: number;
  children: React.ReactNode;
}) {
  return (
    <View style={[regStyles.sectionBox, zIndex != null ? { zIndex } : null]}>
      <View style={regStyles.sectionHead}>
        <View style={regStyles.sectionIconWrap}>
          <Icon name={icon} size={16} color="#0b3d70" strokeWidth={2.1} />
        </View>
        <Text style={regStyles.sectionTitle}>{title}</Text>
      </View>
      <View style={regStyles.sectionBody}>{children}</View>
    </View>
  );
}

export function AdminRegisterScreen() {
  const { go, goBack, adminRegister, sendPhoneOtp, verifyPhoneOtp, toast, t } = useApp();
  const { width } = useWindowDimensions();
  const wide = width >= 760;

  const [org, setOrg] = useState(TEST_PREFILL_ENABLED ? `IDYEE Test Organization ${new Date().getFullYear()}` : '');
  const [type, setType] = useState<string>(TEST_PREFILL_ENABLED ? 'College/institute' : '');
  const [address, setAddress] = useState(TEST_PREFILL_ENABLED ? 'Goregaon East, Mumbai, Maharashtra' : '');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const registrationSuffix = React.useMemo(() => `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`, []);
  const [contact, setContact] = useState(TEST_PREFILL_ENABLED ? 'Test Administrator' : '');
  const [mobile, setMobile] = useState(TEST_PREFILL_ENABLED ? `90${registrationSuffix}` : '');
  const [mobileVerified, setMobileVerified] = useState(TEST_PREFILL_ENABLED);
  const [email, setEmail] = useState(TEST_PREFILL_ENABLED ? `tester${registrationSuffix}@idyee.app` : '');
  const [password, setPassword] = useState(TEST_PREFILL_ENABLED ? 'Test@1234' : '');
  const [confirmPassword, setConfirmPassword] = useState(TEST_PREFILL_ENABLED ? 'Test@1234' : '');
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [policyModal, setPolicyModal] = useState<'terms' | 'privacy' | null>(null);

  const passwordMismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const handleSubmit = async () => {
    if (!org.trim() || !contact.trim() || !mobile.trim() || !email.trim() || password.length < 6) {
      toast(t('Please complete required fields (password min 6 chars)'));
      return;
    }
    if (!type.trim()) {
      toast(t('Please select organization type'));
      return;
    }
    if (password !== confirmPassword) {
      toast(t('Passwords do not match'));
      return;
    }
    if (!mobileVerified) {
      toast(t('Please verify your mobile number with OTP first'));
      return;
    }
    setBusy(true);
    try {
      const created = await adminRegister({
        org: org.trim(),
        type,
        address: address.trim(),
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
        contact: contact.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        password,
      });
      setCreatedId(created.userId);
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Registration failed'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PortalPageShell
      topLeftSlot={(
        <Pressable
          onPress={() => goBack('adminChoices')}
          accessibilityRole="button"
          accessibilityLabel={t('Back')}
          style={({ pressed }) => [styles.portalBackBtn, pressed ? { opacity: 0.78 } : null]}
        >
          <Icon name="back" size={16} color={colors.navy} />
          <Text style={styles.portalBackText}>{t('Back')}</Text>
        </Pressable>
      )}
    >
      <View style={[regStyles.card, wide ? regStyles.cardWide : regStyles.cardMobile]}>
        <View style={regStyles.hero}>
          <MainAdminIllustration />
          <Text style={[regStyles.heading, !wide ? regStyles.headingMobile : null]}>
            {t('Register Your Organization')}
          </Text>
          <Text style={regStyles.subtitle}>
            {t('Get started by providing your organization details')}
          </Text>
        </View>

        <View style={regStyles.sectionsWrap}>
          <RegisterSection icon="building" title={t('Organization Details')} zIndex={30}>
            <View style={wide ? regStyles.twoColRow : regStyles.colStack}>
              <View style={wide ? regStyles.colFlex : undefined}>
                <Field
                  label={t('Organization Name')}
                  required
                  value={org}
                  onChangeText={setOrg}
                  placeholder="e.g. Sunshine Heights"
                />
              </View>
              <View style={[wide ? regStyles.colFlex : undefined, { zIndex: 35 }]}>
                <SelectField
                  label={t('Organization Type')}
                  required
                  value={type}
                  options={ORG_TYPES}
                  onChange={setType}
                  placeholder={t('Select Type')}
                  formatOption={(option) => t(option)}
                />
              </View>
            </View>
          </RegisterSection>

          <RegisterSection icon="pin" title={t('Location')} zIndex={15}>
            <View style={wide ? regStyles.locationRow : regStyles.colStack}>
              <View style={wide ? regStyles.colAddress : undefined}>
                <Field
                  label={t('Full Address')}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="e.g. 123, Linking Road, Mumbai"
                />
                <View style={regStyles.locationHintBox}>
                  <Icon name="pin" size={15} color="#0b3d70" />
                  <Text style={regStyles.locationHintText}>
                    {t('Enter address or tap/drag the pin on the map to locate your main gate.')}
                  </Text>
                </View>
              </View>
              <View style={wide ? regStyles.colMap : undefined}>
                <LocationMapPicker
                  value={coords}
                  onChange={setCoords}
                  address={address}
                  onAddressDetected={setAddress}
                  onToast={toast}
                />
              </View>
            </View>
          </RegisterSection>

          <RegisterSection icon="user" title={t('Contact Person')} zIndex={10}>
            <View style={wide ? regStyles.twoColRow : regStyles.colStack}>
              <View style={wide ? regStyles.colFlex : undefined}>
                <Field
                  label={t('Name')}
                  required
                  value={contact}
                  onChangeText={setContact}
                  placeholder="e.g. Rahul Sharma"
                />
                <Field
                  label={t('Email Address')}
                  required
                  value={email}
                  onChangeText={setEmail}
                  placeholder="e.g. admin@sunshineheights.in"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
              <View style={wide ? regStyles.colFlex : undefined}>
                <Field
                  label={t('Mobile Number')}
                  required
                  value={mobile}
                  onChangeText={setMobile}
                  placeholder="+91 98765 43210"
                  keyboardType="phone-pad"
                />
                <PhoneOtpVerification
                  mobile={mobile}
                  purpose="REGISTER"
                  verified={mobileVerified}
                  onVerifiedChange={setMobileVerified}
                  onSendOtp={sendPhoneOtp}
                  onVerifyOtp={verifyPhoneOtp}
                  onToast={toast}
                />
              </View>
            </View>
          </RegisterSection>

          <RegisterSection icon="lock" title={t('Create Password')} zIndex={5}>
            <View style={wide ? regStyles.twoColRow : regStyles.colStack}>
              <View style={wide ? regStyles.colFlex : undefined}>
                <Field
                  label={t('Password')}
                  required
                  value={password}
                  onChangeText={setPassword}
                  placeholder={t('Create a password')}
                  secureTextEntry
                />
              </View>
              <View style={wide ? regStyles.colFlex : undefined}>
                <Field
                  label={t('Confirm Password')}
                  required
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  placeholder={t('Confirm password')}
                  secureTextEntry
                />
              </View>
            </View>
            {passwordMismatch ? (
              <Text style={regStyles.errorHint}>{t('Passwords do not match')}</Text>
            ) : null}
          </RegisterSection>
        </View>

        <Button
          title={t('Register Organization')}
          icon="arrow"
          fullWidth
          loading={busy}
          disabled={!mobileVerified}
          onPress={handleSubmit}
          style={regStyles.submitBtn}
        />

        <View style={regStyles.policyRow}>
          <Text style={regStyles.policyText}>{t('By registering, you agree to IDYEE policies:')}</Text>
          <Pressable onPress={() => setPolicyModal('terms')}>
            <Text style={regStyles.policyLink}>{t('Terms and Conditions')}</Text>
          </Pressable>
          <Text style={regStyles.policyDot}>•</Text>
          <Pressable onPress={() => setPolicyModal('privacy')}>
            <Text style={regStyles.policyLink}>{t('Privacy Policy')}</Text>
          </Pressable>
        </View>
      </View>

      <ModalSheet
        visible={Boolean(policyModal)}
        title={policyModal === 'terms' ? t('Terms and Conditions') : t('Privacy Policy')}
        onClose={() => setPolicyModal(null)}
      >
        <Text style={styles.modalCopy}>
          {policyModal === 'terms'
            ? t('Organizations agree to manage visitor data responsibly and comply with applicable privacy laws.')
            : t('Camera permission is used only for scanning gate/event QR codes. Location is used only when pinning an organization address. Visitor logs are stored securely in PostgreSQL.')}
        </Text>
      </ModalSheet>

      <ModalSheet
        visible={Boolean(createdId)}
        title={t('Registration Successful')}
        onClose={() => {
          setCreatedId(null);
          go('dashboard');
        }}
      >
        <Text style={styles.modalCopy}>
          {t('Admin User ID')}: <Text style={{ fontWeight: '800', color: colors.purple }}>{createdId}</Text>
        </Text>
        <Button
          title={t('Open Dashboard')}
          fullWidth
          onPress={() => {
            setCreatedId(null);
            go('dashboard');
          }}
          style={{ marginTop: 16 }}
        />
      </ModalSheet>
    </PortalPageShell>
  );
}

const regStyles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 920,
    alignSelf: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#dce6f4',
    marginTop: 4,
    marginBottom: 24,
    ...cardShadow,
  },
  cardWide: {
    paddingHorizontal: 30,
    paddingVertical: 28,
  },
  cardMobile: {
    paddingHorizontal: 14,
    paddingVertical: 18,
  },
  hero: {
    alignItems: 'center',
    marginBottom: 22,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0a2540',
    textAlign: 'center',
    marginTop: 10,
    letterSpacing: -0.3,
  },
  headingMobile: {
    fontSize: 23,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 4,
  },
  sectionsWrap: {
    gap: 16,
  },
  sectionBox: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dce6f4',
    borderRadius: 12,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#eef4fc',
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderTopLeftRadius: 11,
    borderTopRightRadius: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#e2ebf7',
  },
  sectionIconWrap: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: '#dfeaf9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0a2540',
  },
  sectionBody: {
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  twoColRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 18,
  },
  colStack: {
    gap: 4,
  },
  colFlex: {
    flex: 1,
    minWidth: 0,
  },
  colAddress: {
    flex: 0.95,
    minWidth: 0,
  },
  colMap: {
    flex: 1.2,
    minWidth: 0,
  },
  locationHintBox: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: '#f5f9fe',
    borderWidth: 1,
    borderColor: '#e2ecf8',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  locationHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
    color: colors.muted,
  },
  errorHint: {
    marginTop: 4,
    fontSize: 12,
    fontWeight: '700',
    color: '#d93025',
  },
  submitBtn: {
    marginTop: 20,
    backgroundColor: '#072748',
    borderRadius: 12,
    minHeight: 50,
  },
  policyRow: {
    marginTop: 14,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  policyText: {
    fontSize: 12,
    color: colors.muted,
  },
  policyLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#124f8c',
  },
  policyDot: {
    fontSize: 12,
    color: colors.subtle,
  },
});

export function AdminLoginScreen() {
  const { go, goBack, adminLogin, toast, t } = useApp();
  const [userId, setUserId] = useState(LIVE_LOGIN_CREDENTIALS.adminId);
  const [password, setPassword] = useState(LIVE_LOGIN_CREDENTIALS.adminPassword);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setBusy(true);
    try {
      await adminLogin(userId, password);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 460 }]}>
        <View style={styles.authTopRow}>
          <Button title={t('Back')} icon="back" variant="ghost" small onPress={() => goBack('adminChoices')} />
          <LanguageSwitcher variant="light" compact />
        </View>
        <View style={styles.authHeaderCenter}>
          <BrandLockup compact />
          <Text style={styles.authHeading}>{t('Admin Login')}</Text>
          <Text style={styles.authSub}>{t('Sign in with your Admin User ID')}</Text>
        </View>
        <Field label={t('Admin User ID')} value={userId} onChangeText={setUserId} placeholder={t('Admin User ID')} autoCapitalize="characters" autoComplete="off" />
        <Field label={t('Password')} value={password} onChangeText={setPassword} placeholder={t('Password')} secureTextEntry autoComplete="off" />
        <Button title={t('Login')} icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
        <Pressable onPress={() => go('recovery')} style={styles.savedDemoLink}>
          <Text style={styles.savedDemoText}>{t('Forgot Password? Recover account')}</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

export function SubAdminLoginScreen() {
  const { goBack, subAdminLogin, toast, t } = useApp();
  const [loginId, setLoginId] = useState(LIVE_LOGIN_CREDENTIALS.gateLoginId);
  const [password, setPassword] = useState(LIVE_LOGIN_CREDENTIALS.gatePassword);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setBusy(true);
    try {
      await subAdminLogin(loginId, password);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 460 }]}>
        <View style={styles.authTopRow}>
          <Button title={t('Back')} icon="back" variant="ghost" small onPress={() => goBack('adminChoices')} />
          <LanguageSwitcher variant="light" compact />
        </View>
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft, marginBottom: 10 }]}>
            <Icon name="shield" size={24} color={colors.emeraldInk} />
          </View>
          <Text style={styles.authHeading}>{t('Sub-Admin Login')}</Text>
          <Text style={styles.authSub}>{t('Gate Watchman / Security Guard access')}</Text>
        </View>
        <Field label={t('Login ID')} value={loginId} onChangeText={setLoginId} placeholder={t('Login ID')} autoCapitalize="none" autoComplete="off" />
        <Field label={t('Password')} value={password} onChangeText={setPassword} placeholder={t('Password')} secureTextEntry autoComplete="off" />
        <Button title={t('Login')} icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
      </Card>
    </ScrollView>
  );
}

export function EventAdminLoginScreen() {
  const { goBack, eventAdminLogin, toast, t } = useApp();
  const [loginId, setLoginId] = useState(LIVE_LOGIN_CREDENTIALS.eventLoginId);
  const [password, setPassword] = useState(LIVE_LOGIN_CREDENTIALS.eventPassword);
  const [busy, setBusy] = useState(false);

  const handleLogin = async () => {
    setBusy(true);
    try {
      await eventAdminLogin(loginId, password);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Login failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 460 }]}>
        <View style={styles.authTopRow}>
          <Button title={t('Back')} icon="back" variant="ghost" small onPress={() => goBack('adminChoices')} />
          <LanguageSwitcher variant="light" compact />
        </View>
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.amberSoft, marginBottom: 10 }]}>
            <Icon name="calendar" size={24} color={colors.amberInk} />
          </View>
          <Text style={styles.authHeading}>{t('Event Admin Login')}</Text>
          <Text style={styles.authSub}>{t('Manage your assigned fest or event')}</Text>
        </View>
        <Field label={t('Event Admin Login ID')} value={loginId} onChangeText={setLoginId} placeholder={t('Login ID')} autoCapitalize="none" autoComplete="off" />
        <Field label={t('Password')} value={password} onChangeText={setPassword} placeholder={t('Password')} secureTextEntry autoComplete="off" />
        <Button title={t('Login')} icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
      </Card>
    </ScrollView>
  );
}

export function RecoveryScreen() {
  const { go, goBack, requestRecoveryOtp, resetPasswordWithOtp, toast, role, t } = useApp();
  const [userId, setUserId] = useState('');
  const [step, setStep] = useState<'request' | 'verify'>('request');
  const [hint, setHint] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [newPassword, setNewPassword] = useState(TEST_PREFILL_ENABLED ? 'Test@1234' : '');
  const [busy, setBusy] = useState(false);

  const handleRequest = async () => {
    if (!userId.trim()) {
      toast('Enter your Admin User ID');
      return;
    }
    setBusy(true);
    try {
      const res = await requestRecoveryOtp(userId.trim());
      setHint(
        res.devPhoneOtp
          ? `Sent to ${res.maskedMobile} & ${res.maskedEmail}. Dev OTPs — Phone: ${res.devPhoneOtp}, Email: ${res.devEmailOtp}`
          : `OTP sent to ${res.maskedMobile ?? 'phone'} & ${res.maskedEmail ?? 'email'}.`,
      );
      if (TEST_PREFILL_ENABLED && res.devPhoneOtp && res.devEmailOtp) {
        setPhoneOtp(res.devPhoneOtp);
        setEmailOtp(res.devEmailOtp);
      }
      setStep('verify');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to send OTP');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    if (phoneOtp.trim().length !== 6 || emailOtp.trim().length !== 6 || newPassword.length < 6) {
      toast('Enter both 6-digit OTPs and a new password (min 6 chars)');
      return;
    }
    setBusy(true);
    try {
      await resetPasswordWithOtp(userId.trim(), phoneOtp.trim(), emailOtp.trim(), newPassword);
      toast('Password updated! Please log in.');
      go(role === 'ADMIN' ? 'dashboard' : 'adminLogin');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Verification failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 480 }]}>
        <View style={styles.authTopRow}>
          <Button
            title={t('Back')}
            icon="back"
            variant="ghost"
            small
            onPress={() => {
              if (step === 'verify') {
                setStep('request');
                return;
              }
              goBack(role === 'ADMIN' ? 'dashboard' : 'adminLogin');
            }}
          />
          <LanguageSwitcher variant="light" compact />
        </View>
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.lavender, marginBottom: 10 }]}>
            <Icon name="lock" size={24} color={colors.purple} />
          </View>
          <Text style={styles.authHeading}>{t('Password Recovery')}</Text>
          <Text style={styles.authSub}>{t('Recover access using registered Phone & Email OTP')}</Text>
        </View>

        {step === 'request' ? (
          <>
            <Field label={t('Admin User ID')} value={userId} onChangeText={setUserId} placeholder={t('Admin User ID')} autoCapitalize="characters" />
            <Button title={t('Send OTP')} icon="arrow" fullWidth loading={busy} onPress={handleRequest} style={{ marginTop: 10 }} />
          </>
        ) : (
          <>
            <NoticeBox text={hint} />
            <Field label={t('Phone OTP')} value={phoneOtp} onChangeText={setPhoneOtp} placeholder="000000" keyboardType="number-pad" />
            <Field label={t('Email OTP')} value={emailOtp} onChangeText={setEmailOtp} placeholder="000000" keyboardType="number-pad" />
            <Field label={t('New Password')} value={newPassword} onChangeText={setNewPassword} placeholder="Min 6 characters" secureTextEntry />
            <Button title={t('Verify & Reset Password')} variant="green" fullWidth loading={busy} onPress={handleReset} style={{ marginTop: 10 }} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

export function IndividualLoginScreen() {
  const { goBack, pendingGateId, individual, individualLogin, sendPhoneOtp, verifyPhoneOtp, toast, t } = useApp();
  const [name, setName] = useState(individual?.name ?? (TEST_PREFILL_ENABLED ? TEST_INDIVIDUAL.name : ''));
  const [mobile, setMobile] = useState(individual?.mobile ?? (TEST_PREFILL_ENABLED ? TEST_INDIVIDUAL.mobile : ''));
  const [mobileVerified, setMobileVerified] = useState(TEST_PREFILL_ENABLED);
  const [location, setLocation] = useState(individual?.location ?? (TEST_PREFILL_ENABLED ? TEST_INDIVIDUAL.location : ''));
  const [busy, setBusy] = useState(false);

  const handleSubmit = async () => {
    if (!name.trim() || mobile.trim().length < 6) {
      toast('Enter your full name and mobile number');
      return;
    }
    if (!location.trim()) {
      toast('Enter your location');
      return;
    }
    if (!mobileVerified) {
      toast('Please verify your mobile number with OTP first');
      return;
    }
    setBusy(true);
    try {
      await individualLogin(name, mobile, location);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 500 }]}>
        <View style={styles.authTopRow}>
          <Button title={t('Back')} icon="back" variant="ghost" small onPress={() => goBack('welcome')} />
          <LanguageSwitcher variant="light" compact />
        </View>
        <View style={styles.authHeaderCenter}>
          <BrandLockup compact />
          <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft, marginTop: 14 }]}>
            <Icon name="user" size={26} color={colors.emeraldInk} />
          </View>
          <Text style={styles.authHeading}>{t('Individual Login')}</Text>
          <Text style={styles.authSub}>
            {pendingGateId ? t('Sign in to continue to the scanned gate form.') : t('Visitors, students, delivery, courier & parcel services')}
          </Text>
        </View>

        <Field label={t('Full Name')} required value={name} onChangeText={setName} placeholder={t('Full Name')} />
        <Field label={t('Mobile Number')} required value={mobile} onChangeText={setMobile} placeholder={t('Mobile Number')} keyboardType="phone-pad" />
        <PhoneOtpVerification
          mobile={mobile}
          purpose="INDIVIDUAL_LOGIN"
          required
          verified={mobileVerified}
          onVerifiedChange={setMobileVerified}
          onSendOtp={sendPhoneOtp}
          onVerifyOtp={verifyPhoneOtp}
          onToast={toast}
        />
        <Field label={t('Location')} required value={location} onChangeText={setLocation} placeholder="e.g. Goregaon East" />

        <Button
          title={t('Login / Continue')}
          icon="arrow"
          fullWidth
          loading={busy}
          disabled={!mobileVerified}
          onPress={handleSubmit}
          style={{ marginTop: 10 }}
        />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  authTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    flexWrap: 'wrap',
  },
  portalBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 99,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderWidth: 1,
    borderColor: '#dce6f5',
  },
  portalBackText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
  },
  portalHero: {
    alignItems: 'center',
    marginBottom: 22,
    maxWidth: 540,
    width: '100%',
  },
  portalHeroDesktop: {
    marginBottom: 30,
    maxWidth: 640,
  },
  portalHeading: {
    fontSize: 31,
    fontWeight: '800',
    color: colors.navy,
    textAlign: 'center',
    letterSpacing: -0.4,
    marginTop: 4,
  },
  portalHeadingDesktop: {
    fontSize: 34,
    color: '#0a2540',
    letterSpacing: -0.5,
    marginTop: 8,
  },
  portalHeadingAccent: {
    color: '#0f50a6',
  },
  portalHeadingDesktopAccent: {
    color: '#0a2540',
  },
  portalSubheading: {
    fontSize: 15,
    color: '#4e627a',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 21,
  },
  portalSubheadingDesktop: {
    fontSize: 16.5,
    marginTop: 8,
  },
  portalCardsWrap: {
    width: '100%',
    maxWidth: 540,
    gap: 16,
  },
  portalCardsWide: {
    maxWidth: 856,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 28,
  },
  adminCardsWide: {
    maxWidth: 1080,
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 18,
  },
  portalCardCol: {
    flex: 1,
  },
  screenBg: {
    flex: 1,
    backgroundColor: '#eef4fc',
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  savedDemoLink: {
    alignItems: 'center',
    paddingVertical: 12,
    marginTop: 6,
  },
  savedDemoText: {
    color: colors.purple,
    fontWeight: '700',
    fontSize: 12.5,
  },
  centeredScreen: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  authBox: {
    width: '100%',
    padding: 24,
    borderRadius: radius.xxl,
  },
  authHeaderCenter: {
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 14,
  },
  authHeading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 10,
    textAlign: 'center',
  },
  authSub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 2,
    textAlign: 'center',
  },
  chipLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#615d79',
    marginTop: 8,
    marginBottom: 4,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  selectChip: {
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  selectChipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  selectChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  selectChipTextActive: {
    color: colors.white,
  },
  mapFake: {
    height: 64,
    borderRadius: 12,
    backgroundColor: '#e9f2f9',
    borderWidth: 1,
    borderColor: '#d4e2f0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 8,
  },
  mapFakeText: {
    fontWeight: '600',
    color: '#3f536e',
    fontSize: 13,
  },
  rowGap: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  modalCopy: {
    fontSize: 14,
    color: colors.ink,
    lineHeight: 20,
  },
});
