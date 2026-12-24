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
import { BrandLockup, Icon, type IconName } from '../components/Icon';
import { Button, Card, Field, ModalSheet, NoticeBox, Pill } from '../components/UI';
import { LocationMapPicker } from '../components/LocationMapPicker';
import { PhoneOtpVerification } from '../components/PhoneOtpVerification';
import { TEST_DEMO_CREDENTIALS, TEST_INDIVIDUAL, TEST_PREFILL_ENABLED } from '../testPrefill';

const FEATURES: Array<{ icon: IconName; title: string; subtitle: string }> = [
  { icon: 'scan', title: 'QR based entry & exit', subtitle: 'Fast, secure verification at every gate' },
  { icon: 'users', title: 'Visitor management', subtitle: 'Digital passes and verified guest records' },
  { icon: 'pin', title: 'Location verification', subtitle: 'Know where every entry is recorded' },
  { icon: 'chart', title: 'Live reports & insights', subtitle: 'One view for your organization operations' },
];

export function WelcomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 860;
  const { go, mode, setMode, apiUrl, setApiUrl, toast, individual, individualLogin, adminLogin } = useApp();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [urlDraft, setUrlDraft] = useState(apiUrl);

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.welcomeContainer}>
      <View style={styles.welcomeBrandRow}>
        <BrandLockup showTagline />
        <Pressable onPress={() => { setUrlDraft(apiUrl); setSettingsOpen(true); }} style={styles.modeChip}>
          <View style={[styles.modeDot, { backgroundColor: mode === 'live' ? colors.emerald : colors.amber }]} />
          <Text style={styles.modeChipText}>{mode === 'live' ? 'LIVE API' : 'DEMO MODE'}</Text>
        </Pressable>
      </View>

      <View style={[styles.welcomeLayout, isWide ? styles.welcomeWide : null]}>
        <View style={[styles.welcomeCopy, isWide ? { flex: 1.05 } : null]}>
          <Text style={styles.eyebrow}>SMART ENTRY PLATFORM</Text>
          <Text style={[styles.heroTitle, { fontSize: isWide ? 54 : 38, lineHeight: isWide ? 60 : 44 }]}>
            Entry,{'\n'}
            <Text style={{ color: colors.purple }}>made simple.</Text>
          </Text>
          <Text style={styles.heroSub}>
            One secure identity for students, staff, visitors and gate teams. Fast QR-based access with clear records
            and smarter organization management.
          </Text>

          <View style={styles.featureStack}>
            {FEATURES.map((f) => (
              <View key={f.title} style={styles.featureRow}>
                <View style={styles.featureIcon}>
                  <Icon name={f.icon} size={19} color={colors.purple} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureSub}>{f.subtitle}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <Card style={[styles.welcomePanel, isWide ? { flex: 0.95 } : null]}>
          <View style={styles.panelTop}>
            <Text style={styles.eyebrow}>GET STARTED</Text>
            <Pill label="● SYSTEM ONLINE" tone="green" />
          </View>

          <Text style={styles.panelTitle}>Welcome to IDYEE</Text>
          <Text style={styles.panelSub}>Choose how you want to continue</Text>

          {TEST_PREFILL_ENABLED ? (
            <>
              <NoticeBox text="Offline Demo Mode is active. Sample values are ready; demo entries stay on this browser or device." />
              <Button
                title="Open Main Admin Demo"
                icon="arrow"
                fullWidth
                onPress={async () => {
                  try {
                    await adminLogin(TEST_DEMO_CREDENTIALS.adminId, TEST_DEMO_CREDENTIALS.adminPassword);
                  } catch (e) {
                    toast(e instanceof Error ? e.message : 'Unable to open demo account');
                  }
                }}
                style={{ marginBottom: 10 }}
              />
            </>
          ) : null}

          <Pressable
            onPress={() => go('adminChoices')}
            style={({ pressed }) => [styles.roleCard, pressed ? styles.rolePressed : null]}
          >
            <View style={[styles.roleIcon, { backgroundColor: colors.lavender }]}>
              <Icon name="building" size={23} color={colors.purple} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.roleTitle}>Admin</Text>
              <Text style={styles.roleSub}>For residential, commercial and college/institute</Text>
            </View>
            <Icon name="arrow" size={18} color={colors.purple} />
          </Pressable>

          <Pressable
            onPress={() => go('individualLogin')}
            style={({ pressed }) => [styles.roleCard, pressed ? styles.rolePressed : null]}
          >
            <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft }]}>
              <Icon name="user" size={23} color={colors.emeraldInk} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.roleTitle}>Individual</Text>
              <Text style={styles.roleSub}>Visitors, students, delivery, courier & parcel services</Text>
            </View>
            <Icon name="arrow" size={18} color={colors.purple} />
          </Pressable>

          {mode === 'demo' && individual ? (
            <Pressable
              onPress={async () => {
                try {
                  await individualLogin(individual.name, individual.mobile, individual.location);
                } catch (e) {
                  toast(e instanceof Error ? e.message : 'Unable to open saved demo account');
                }
              }}
              style={styles.savedDemoLink}
            >
              <Text style={styles.savedDemoText}>Open saved demo account ({individual.name}) →</Text>
            </Pressable>
          ) : null}

          <View style={styles.welcomeFoot}>
            <Text style={styles.footText}>Secure • Simple • Smart</Text>
            <Text style={styles.footText}>IDYEE © 2026</Text>
          </View>
        </Card>
      </View>

      <ModalSheet visible={settingsOpen} title="Backend Connection Mode" onClose={() => setSettingsOpen(false)}>
        <NoticeBox text={TEST_PREFILL_ENABLED
          ? 'Offline Demo Mode is active for this temporary test build. Demo data stays on this browser or device.'
          : 'Offline Demo Mode stores data locally on this device so you can test every flow without starting PostgreSQL. Switch to Live API to connect to your Node.js + Express + PostgreSQL server.'} />
        <View style={styles.rowGap}>
          <Button
            title="Offline Demo"
            variant={mode === 'demo' ? 'primary' : 'secondary'}
            onPress={async () => {
              await setMode('demo');
              setSettingsOpen(false);
            }}
            style={{ flex: 1 }}
          />
          {!TEST_PREFILL_ENABLED ? (
            <Button
              title="Live API"
              variant={mode === 'live' ? 'primary' : 'secondary'}
              onPress={async () => {
                await setApiUrl(urlDraft);
                await setMode('live');
                setSettingsOpen(false);
              }}
              style={{ flex: 1 }}
            />
          ) : null}
        </View>
        <Field
          label="Express API Base URL"
          value={urlDraft}
          onChangeText={setUrlDraft}
          placeholder="http://10.0.2.2:4000/api"
          autoCapitalize="none"
        />
        <Button
          title="Save API URL"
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
    </ScrollView>
  );
}

export function AdminChoicesScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 800;
  const { go } = useApp();

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 960 }]}>
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('welcome')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <BrandLockup />
          <Text style={styles.authHeading}>Select your access</Text>
          
        </View>

        <View style={[styles.choiceGrid, isWide ? { flexDirection: 'row' } : null]}>
          <View style={styles.choiceCard}>
            <View style={[styles.roleIcon, { backgroundColor: colors.lavender }]}>
              <Icon name="building" size={23} color={colors.purple} />
            </View>
            <Text style={styles.choiceTitle}>Main Admin</Text>
            <Text style={styles.choiceSub}>Manage your organization, gates, users and reports.</Text>
            <Button title="Create admin account" icon="arrow" fullWidth onPress={() => go('adminRegister')} />
            <Button title="Existing admin login" variant="ghost" small fullWidth onPress={() => go('adminLogin')} style={{ marginTop: 8 }} />
          </View>

          <View style={styles.choiceCard}>
            <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft }]}>
              <Icon name="shield" size={23} color={colors.emeraldInk} />
            </View>
            <Text style={styles.choiceTitle}>Sub-Admin</Text>
            <Text style={styles.choiceSub}>Sub-Admin watchman or guard to verify QR passes and log entries.</Text>
            <Button title="Security login" variant="green" icon="arrow" fullWidth onPress={() => go('subAdminLogin')} />
          </View>

          <View style={styles.choiceCard}>
            <View style={[styles.roleIcon, { backgroundColor: colors.amberSoft }]}>
              <Icon name="calendar" size={23} color={colors.amberInk} />
            </View>
            <Text style={styles.choiceTitle}>Sub Event Admin</Text>
            <Text style={styles.choiceSub}>Manage assigned college fest registrations and participant access.</Text>
            <Button title="Event admin login" variant="secondary" icon="arrow" fullWidth onPress={() => go('eventAdminLogin')} />
          </View>
        </View>
      </Card>
    </ScrollView>
  );
}

export function AdminRegisterScreen() {
  const { go, adminRegister, sendPhoneOtp, verifyPhoneOtp, toast } = useApp();
  const [org, setOrg] = useState(TEST_PREFILL_ENABLED ? `IDYEE Test Organization ${new Date().getFullYear()}` : '');
  const [type, setType] = useState<string>('College');
  const [address, setAddress] = useState(TEST_PREFILL_ENABLED ? 'Goregaon East, Mumbai, Maharashtra' : '');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const registrationSuffix = React.useMemo(() => `${Date.now().toString().slice(-6)}${Math.floor(Math.random() * 90 + 10)}`, []);
  const [contact, setContact] = useState(TEST_PREFILL_ENABLED ? 'Test Administrator' : '');
  const [mobile, setMobile] = useState(TEST_PREFILL_ENABLED ? `90${registrationSuffix}` : '');
  const [mobileVerified, setMobileVerified] = useState(TEST_PREFILL_ENABLED);
  const [email, setEmail] = useState(TEST_PREFILL_ENABLED ? `tester${registrationSuffix}@idyee.app` : '');
  const [password, setPassword] = useState(TEST_PREFILL_ENABLED ? 'Test@1234' : '');
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!org.trim() || !contact.trim() || !mobile.trim() || !email.trim() || password.length < 6) {
      toast('Please complete required fields (password min 6 chars)');
      return;
    }
    if (!mobileVerified) {
      toast('Please verify your mobile number with OTP first');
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
      toast(e instanceof Error ? e.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView style={styles.screenBg} contentContainerStyle={styles.centeredScreen}>
      <Card style={[styles.authBox, { maxWidth: 760 }]}>
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('adminChoices')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <BrandLockup compact />
          <Text style={styles.authHeading}>Register Your Organization</Text>
          <Text style={styles.authSub}>Create your Main Admin account</Text>
        </View>

        <Field label="Organization Name *" value={org} onChangeText={setOrg} placeholder="e.g. Sunshine Heights" />

        <Text style={styles.chipLabel}>Organization Type</Text>
        <View style={styles.chipWrap}>
          {ORG_TYPES.map((t) => (
            <Pressable
              key={t}
              onPress={() => setType(t)}
              style={[styles.selectChip, type === t ? styles.selectChipActive : null]}
            >
              <Text style={[styles.selectChipText, type === t ? styles.selectChipTextActive : null]}>{t}</Text>
            </Pressable>
          ))}
        </View>

        <Field label="Full Address" value={address} onChangeText={setAddress} placeholder="Enter full address" />

        <LocationMapPicker
          value={coords}
          onChange={setCoords}
          address={address}
          onAddressDetected={setAddress}
          onToast={toast}
        />

        <Field label="Contact Person Name *" value={contact} onChangeText={setContact} placeholder="Full name" />
        <Field label="Mobile Number *" value={mobile} onChangeText={setMobile} placeholder="+91 mobile number" keyboardType="phone-pad" />
        {TEST_PREFILL_ENABLED ? (
          <NoticeBox text="Test mode: sample details are ready and mobile verification is marked complete." />
        ) : (
          <PhoneOtpVerification
            mobile={mobile}
            purpose="REGISTER"
            verified={mobileVerified}
            onVerifiedChange={setMobileVerified}
            onSendOtp={sendPhoneOtp}
            onVerifyOtp={verifyPhoneOtp}
            onToast={toast}
          />
        )}
        <Field label="Email Address *" value={email} onChangeText={setEmail} placeholder="name@example.com" keyboardType="email-address" autoCapitalize="none" />
        <Field label="Password *" value={password} onChangeText={setPassword} placeholder="Min 6 characters" secureTextEntry />

        <Button
          title="Register Organization"
          icon="arrow"
          fullWidth
          loading={busy}
          disabled={!mobileVerified}
          onPress={handleSubmit}
          style={{ marginTop: 10 }}
        />
      </Card>

      <ModalSheet
        visible={Boolean(createdId)}
        title="Registration Successful"
        onClose={() => {
          setCreatedId(null);
          go('dashboard');
        }}
      >
        <Text style={styles.modalCopy}>
          Your Admin User ID is <Text style={{ fontWeight: '800', color: colors.purple }}>{createdId}</Text>.
        </Text>
        <Text style={[styles.modalCopy, { marginTop: 8 }]}>Use this ID to sign in to the Admin dashboard anytime.</Text>
        <Button
          title="Open Dashboard"
          fullWidth
          onPress={() => {
            setCreatedId(null);
            go('dashboard');
          }}
          style={{ marginTop: 16 }}
        />
      </ModalSheet>
    </ScrollView>
  );
}

export function AdminLoginScreen() {
  const { go, adminLogin, toast, mode } = useApp();
  const [userId, setUserId] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.adminId : '');
  const [password, setPassword] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.adminPassword : '');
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
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('adminChoices')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <BrandLockup compact />
          <Text style={styles.authHeading}>Admin Login</Text>
          <Text style={styles.authSub}>Sign in with your Admin User ID</Text>
        </View>
        {mode === 'demo' || TEST_PREFILL_ENABLED ? <NoticeBox text="Demo credentials prefilled: IDY-DEMO01 / Demo@1234" /> : null}
        <Field label="Admin User ID" value={userId} onChangeText={setUserId} placeholder="e.g. IDY-ABC123" autoCapitalize="characters" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
        <Button title="Login" icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
        <Pressable onPress={() => go('recovery')} style={styles.savedDemoLink}>
          <Text style={styles.savedDemoText}>Forgot Password? Recover account</Text>
        </Pressable>
      </Card>
    </ScrollView>
  );
}

export function SubAdminLoginScreen() {
  const { go, subAdminLogin, toast, mode } = useApp();
  const [loginId, setLoginId] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.gateLoginId : '');
  const [password, setPassword] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.gatePassword : '');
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
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('adminChoices')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft, marginBottom: 10 }]}>
            <Icon name="shield" size={24} color={colors.emeraldInk} />
          </View>
          <Text style={styles.authHeading}>Sub-Admin Login</Text>
          <Text style={styles.authSub}>Gate Watchman / Security Guard access</Text>
        </View>
        {mode === 'demo' || TEST_PREFILL_ENABLED ? <NoticeBox text="Demo credentials prefilled: gate1demo / Gate@1234" /> : null}
        <Field label="Login ID" value={loginId} onChangeText={setLoginId} placeholder="Login ID" autoCapitalize="none" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
        <Button title="Login" variant="green" icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
      </Card>
    </ScrollView>
  );
}

export function EventAdminLoginScreen() {
  const { go, eventAdminLogin, toast, mode } = useApp();
  const [loginId, setLoginId] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.eventLoginId : '');
  const [password, setPassword] = useState(mode === 'demo' || TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.eventPassword : '');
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
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('adminChoices')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.amberSoft, marginBottom: 10 }]}>
            <Icon name="calendar" size={24} color={colors.amberInk} />
          </View>
          <Text style={styles.authHeading}>Event Admin Login</Text>
          <Text style={styles.authSub}>Manage your assigned fest or event</Text>
        </View>
        {mode === 'demo' || TEST_PREFILL_ENABLED ? <NoticeBox text="Demo credentials prefilled: eventubuntu / Event@1234" /> : null}
        <Field label="Event Admin Login ID" value={loginId} onChangeText={setLoginId} placeholder="Login ID" autoCapitalize="none" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
        <Button title="Login" icon="arrow" fullWidth loading={busy} onPress={handleLogin} style={{ marginTop: 10 }} />
      </Card>
    </ScrollView>
  );
}

export function RecoveryScreen() {
  const { go, requestRecoveryOtp, resetPasswordWithOtp, toast, role } = useApp();
  const [userId, setUserId] = useState(TEST_PREFILL_ENABLED ? TEST_DEMO_CREDENTIALS.adminId : '');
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
        <Button
          title="Back"
          icon="back"
          variant="ghost"
          small
          onPress={() => go(role === 'ADMIN' ? 'dashboard' : 'adminLogin')}
          style={{ alignSelf: 'flex-start' }}
        />
        <View style={styles.authHeaderCenter}>
          <View style={[styles.roleIcon, { backgroundColor: colors.lavender, marginBottom: 10 }]}>
            <Icon name="lock" size={24} color={colors.purple} />
          </View>
          <Text style={styles.authHeading}>Password Recovery</Text>
          <Text style={styles.authSub}>Recover access using registered Phone & Email OTP</Text>
        </View>

        {step === 'request' ? (
          <>
            <Field label="Admin User ID" value={userId} onChangeText={setUserId} placeholder="e.g. IDY-DEMO01" autoCapitalize="characters" />
            <Button title="Send OTP" icon="arrow" fullWidth loading={busy} onPress={handleRequest} style={{ marginTop: 10 }} />
          </>
        ) : (
          <>
            <NoticeBox text={hint} />
            <Field label="Phone OTP" value={phoneOtp} onChangeText={setPhoneOtp} placeholder="000000" keyboardType="number-pad" />
            <Field label="Email OTP" value={emailOtp} onChangeText={setEmailOtp} placeholder="000000" keyboardType="number-pad" />
            <Field label="New Password" value={newPassword} onChangeText={setNewPassword} placeholder="Min 6 characters" secureTextEntry />
            <Button title="Verify & Reset Password" variant="green" fullWidth loading={busy} onPress={handleReset} style={{ marginTop: 10 }} />
          </>
        )}
      </Card>
    </ScrollView>
  );
}

export function IndividualLoginScreen() {
  const { go, mode, pendingGateId, individual, individualLogin, sendPhoneOtp, verifyPhoneOtp, toast } = useApp();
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
        <Button title="Back" icon="back" variant="ghost" small onPress={() => go('welcome')} style={{ alignSelf: 'flex-start' }} />
        <View style={styles.authHeaderCenter}>
          <BrandLockup compact />
          <View style={[styles.roleIcon, { backgroundColor: colors.emeraldSoft, marginTop: 14 }]}>
            <Icon name="user" size={26} color={colors.emeraldInk} />
          </View>
          <Text style={styles.authHeading}>Individual Login</Text>
          <Text style={styles.authSub}>
            {pendingGateId ? 'Sign in to continue to the scanned gate form.' : 'Visitors, students, delivery, courier & parcel services'}
          </Text>
        </View>
        {pendingGateId && mode === 'demo' ? <NoticeBox text="This is an offline demo QR. Your entry is only visible in this browser or app on this device." /> : null}

        <Field label="Full Name" value={name} onChangeText={setName} placeholder="Your full name" />
        <Field label="Mobile Number" value={mobile} onChangeText={setMobile} placeholder="10-digit mobile number" keyboardType="phone-pad" />
        {TEST_PREFILL_ENABLED ? (
          <NoticeBox text="Test mode: this sample visitor is marked verified so you can continue directly." />
        ) : (
          <PhoneOtpVerification
            mobile={mobile}
            purpose="INDIVIDUAL_LOGIN"
            verified={mobileVerified}
            onVerifiedChange={setMobileVerified}
            onSendOtp={sendPhoneOtp}
            onVerifyOtp={verifyPhoneOtp}
            onToast={toast}
          />
        )}
        <Field label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Goregaon East" />

        <Button
          title="Login / Continue"
          variant="green"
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
  screenBg: {
    flex: 1,
    backgroundColor: '#f4f2ff',
  },
  welcomeContainer: {
    padding: 20,
    paddingBottom: 40,
    maxWidth: 1240,
    width: '100%',
    alignSelf: 'center',
  },
  welcomeBrandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  modeDot: {
    width: 8,
    height: 8,
    borderRadius: 99,
  },
  modeChipText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: 0.6,
  },
  welcomeLayout: {
    flexDirection: 'column-reverse',
    gap: 24,
  },
  welcomeWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 44,
    paddingTop: 18,
  },
  welcomeCopy: {
    gap: 12,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
    color: colors.subtle,
  },
  heroTitle: {
    fontWeight: '800',
    color: colors.navy,
    letterSpacing: -1,
  },
  heroSub: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.muted,
    maxWidth: 500,
  },
  featureStack: {
    gap: 10,
    marginTop: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#eeebf8',
    borderRadius: 15,
    padding: 13,
    ...cardShadow,
  },
  featureIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featureTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
  },
  featureSub: {
    fontSize: 11.5,
    color: colors.muted,
  },
  welcomePanel: {
    padding: 24,
    borderRadius: radius.xxl,
  },
  panelTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  panelTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 18,
  },
  panelSub: {
    color: colors.muted,
    marginTop: 2,
    marginBottom: 14,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    borderWidth: 1,
    borderColor: '#eeeaf8',
    borderRadius: 16,
    padding: 15,
    marginTop: 12,
    backgroundColor: '#fcfbff',
  },
  rolePressed: {
    borderColor: colors.purpleLight,
    backgroundColor: colors.lavenderSoft,
  },
  roleIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy,
  },
  roleSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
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
  welcomeFoot: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  footText: {
    fontSize: 10.5,
    color: colors.subtle,
    fontWeight: '600',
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
  choiceGrid: {
    gap: 14,
    marginTop: 8,
  },
  choiceCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ece9f7',
    backgroundColor: '#fcfbff',
    borderRadius: 18,
    padding: 20,
    gap: 10,
  },
  choiceTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 4,
  },
  choiceSub: {
    fontSize: 12.5,
    color: colors.muted,
    lineHeight: 18,
    marginBottom: 6,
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
