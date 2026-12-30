import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { customFieldNames, entryDetails, isGateFieldEnabled, parseQrTarget } from '../gateCheckIn';
import { formatTranslated } from '../i18n';
import { cardShadow, colors, REASON_TO_ENTER_OPTIONS } from '../theme';
import type { EntryRecord, EventItem, Gate, IndividualPassSummary } from '../types';
import { BrandLockup, Icon, type IconName } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Button, Card, EmptyState, Field, ModalSheet, NoticeBox, Pill, SelectField } from '../components/UI';
import {
  CameraCaptureModal,
  CaptureActionField,
  EntryMediaBadges,
  SignaturePadModal,
  parseSignaturePaths,
  verifyBiometricIdentity,
} from '../components/CaptureModals';
import { QrScannerView, warmUpQrScanner } from '../components/QrScannerView';
import { TEST_ENTRY, TEST_EVENT_CODE, TEST_INDIVIDUAL, TEST_PREFILL_ENABLED } from '../testPrefill';

const MORE_ITEMS = [
  'Chat with Support',
  'FAQs',
  'How IDYEE Works',
  'Report an Issue',
  'Email Support',
  'Call Support',
  'Privacy Policy',
  'Terms and Conditions',
  'IDYEE Version 1.0.0',
];

export function IndividualAppScreen() {
  const {
    individual,
    mobileTab,
    setMobileTab,
    goBack,
    canGoBack,
    notifications,
    refreshNotifications,
    refreshIndividualActivity,
    pendingGateId,
    setPendingGateId,
    loadGateCheckIn,
    loadAvailableGatesForScanner,
    loadIndividualPasses,
    scanEventQr,
    scanGateQr,
    confirmIndividualExit,
    lookupEventByCode,
    sendEventRequest,
    updateIndividualProfile,
    saveIndividualEntryDefaults,
    deleteAccount,
    submitSupportIssue,
    logout,
    toast,
    t,
    language,
  } = useApp();

  const [activityScope, setActivityScope] = useState<'all' | 'today'>('all');
  const [activity, setActivity] = useState<EntryRecord[]>([]);
  const [passes, setPasses] = useState<IndividualPassSummary>({ approvedPasses: [], requests: [] });
  const pendingPassRequests = passes.requests.filter((request) => request.status === 'PENDING');

  const [approvedPassesOpen, setApprovedPassesOpen] = useState(false);
  const [passesLoading, setPassesLoading] = useState(false);
  const [cameraScanOpen, setCameraScanOpen] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [scanError, setScanError] = useState('');
  const [scanBusyMessage, setScanBusyMessage] = useState('');
  const [scannerKey, setScannerKey] = useState(0);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const scannedLock = useRef(false);
  const lastInvalidScanAt = useRef(0);
  const cachedGatesRef = useRef<Map<string, Gate>>(new Map());
  const [eventScanResult, setEventScanResult] = useState<{ verified: boolean; participantName?: string; eventName?: string; message: string } | null>(null);

  const [exitConfirm, setExitConfirm] = useState<{ entry: EntryRecord; gateName: string } | null>(null);

  // Gate Check-In Form (Fixed fields + enabled optional gate features)
  const [checkInGate, setCheckInGate] = useState<Gate | null>(null);
  const [checkInLocation, setCheckInLocation] = useState(TEST_PREFILL_ENABLED ? TEST_ENTRY.location : '');
  const [checkInReason, setCheckInReason] = useState(TEST_PREFILL_ENABLED ? TEST_ENTRY.reason : '');
  const [checkInRoom, setCheckInRoom] = useState(TEST_PREFILL_ENABLED ? TEST_ENTRY.room : '');
  const [checkInExtras, setCheckInExtras] = useState<Record<string, string>>(TEST_PREFILL_ENABLED ? { 'Vehicle Number': TEST_ENTRY.vehicleNumber } : {});
  const [checkInCamera, setCheckInCamera] = useState<'Face Photo' | 'Vehicle Photo' | null>(null);
  const [checkInSigOpen, setCheckInSigOpen] = useState(false);
  const [checkInBusy, setCheckInBusy] = useState(false);
  const [checkInNotice, setCheckInNotice] = useState('');
  const checkInGateFieldsRef = useRef<string[]>([]);
  const customFields = customFieldNames(checkInGate?.fields ?? []);

  useEffect(() => {
    checkInGateFieldsRef.current = checkInGate?.fields ?? [];
  }, [checkInGate?.fields]);

  // If an admin adds or removes a gate column while the QR form is open,
  // refresh the form without making the visitor close and scan again.
  useEffect(() => {
    if (!checkInGate) return;
    const gateId = checkInGate.id;
    let active = true;
    const refreshGateForm = async () => {
      try {
        const { gate } = await loadGateCheckIn(gateId);
        if (!active) return;
        const currentFields = checkInGateFieldsRef.current;
        const fieldsChanged = currentFields.length !== gate.fields.length
          || currentFields.some((field, index) => field !== gate.fields[index]);
        if (fieldsChanged) {
          setCheckInGate((current) => current?.id === gateId ? gate : current);
          setCheckInNotice('The gate form was updated. Review the new fields before submitting.');
        }
      } catch {
        // Keep the current form usable if a background refresh briefly fails.
      }
    };
    const refreshTimer = setInterval(() => void refreshGateForm(), 5000);
    return () => {
      active = false;
      clearInterval(refreshTimer);
    };
  }, [checkInGate?.id, loadGateCheckIn]);

  const [passModalOpen, setPassModalOpen] = useState(false);
  const [passCode, setPassCode] = useState(TEST_PREFILL_ENABLED ? TEST_EVENT_CODE : '');
  const [loadedEvent, setLoadedEvent] = useState<EventItem | null>(null);
  const [regForm, setRegForm] = useState<Record<string, string>>({});

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editMobile, setEditMobile] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editReasonToEnter, setEditReasonToEnter] = useState('');
  const [editRoomNumber, setEditRoomNumber] = useState('');
  const [deleteAcctOpen, setDeleteAcctOpen] = useState(false);
  const [deleteAcctBusy, setDeleteAcctBusy] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const [infoModal, setInfoModal] = useState<string | null>(null);
  const [issueMsg, setIssueMsg] = useState(TEST_PREFILL_ENABLED ? 'Testing the individual support form from the demo app.' : '');

  const loadActivity = useCallback(
    async (scope: 'all' | 'today' = activityScope) => {
      try {
        setActivity(await refreshIndividualActivity(scope));
      } catch (e) {
        toast(e instanceof Error ? e.message : t('Unable to load activity'));
      }
    },
    [activityScope, refreshIndividualActivity, t, toast],
  );

  useEffect(() => {
    void loadActivity(activityScope);
    void refreshNotifications().catch(() => {});
  }, [activityScope, loadActivity, refreshNotifications]);

  const openNotificationsModal = () => {
    setNotifOpen(true);
    void refreshNotifications().catch(() => {});
  };

  const activeExitEntry = activity.find((entry) => !entry.exitTime && entry.gate?.exitEnabled) ?? null;
  const recentActivity = activity.slice(0, 3);
  const recentActivityWithOpenExit = activeExitEntry && !recentActivity.some((entry) => entry.id === activeExitEntry.id)
    ? [activeExitEntry, ...recentActivity.slice(0, 2)]
    : recentActivity;
  const profileAdditionalDetails = new Map<string, string>();
  const profileMediaDetails: Record<string, string> = {};
  activity.forEach((entry) => {
    Object.entries(entry.details ?? {}).forEach(([field, rawValue]) => {
      const trimmed = rawValue?.trim();
      if (
        ['Location', 'Reason to Enter', 'Room Number / House Number'].includes(field)
        || !trimmed
      ) return;

      if (field === 'Face Photo' || field === 'Vehicle Photo') {
        if (profileMediaDetails[field] || profileAdditionalDetails.has(field)) return;
        if (/^(data:|file:|https?:|blob:)/i.test(trimmed)) {
          profileMediaDetails[field] = trimmed;
        } else {
          profileAdditionalDetails.set(field, 'Captured');
        }
        return;
      }

      if (field === 'Signature') {
        if (profileMediaDetails[field] || profileAdditionalDetails.has(field)) return;
        if (parseSignaturePaths(trimmed).length) {
          profileMediaDetails[field] = trimmed;
        } else {
          profileAdditionalDetails.set(field, 'Signed');
        }
        return;
      }

      if (!profileAdditionalDetails.has(field)) {
        profileAdditionalDetails.set(field, trimmed);
      }
    });
  });

  const openApprovedPasses = async () => {
    setPasses({ approvedPasses: [], requests: [] });
    setPassesLoading(true);
    setApprovedPassesOpen(true);
    const passLoad = loadIndividualPasses()
      .then(setPasses)
      .catch(() => setPasses({ approvedPasses: [], requests: [] }))
      .finally(() => setPassesLoading(false));
    await passLoad;
  };

  useEffect(() => {
    warmUpQrScanner();
    void loadAvailableGatesForScanner()
      .then((gatesList) => {
        const next = new Map<string, Gate>();
        gatesList.forEach((gate) => next.set(gate.id, gate));
        cachedGatesRef.current = next;
      })
      .catch(() => {});
  }, [loadAvailableGatesForScanner]);

  const openCameraScanner = async () => {
    scannedLock.current = false;
    lastInvalidScanAt.current = 0;
    setCameraError('');
    setScanError('');
    setScanBusyMessage('');
    setScannerKey((prev) => prev + 1);
    setCameraScanOpen(true);
    if (Platform.OS === 'web') return;
    try {
      const permission = cameraPermission?.granted ? cameraPermission : await requestCameraPermission();
      if (!permission?.granted) setCameraError('Camera permission denied. Please allow camera access to scan QR codes.');
    } catch {
      setCameraError('Camera is not available on this device/browser.');
    }
  };

  const openPassesModal = async () => {
    setLoadedEvent(null);
    setPassCode(TEST_PREFILL_ENABLED ? TEST_EVENT_CODE : '');
    setRegForm({});
    setPassModalOpen(true);
    try {
      const summary = await loadIndividualPasses();
      setPasses(summary);
    } catch {
      // ignore
    }
  };

  const openCheckInForm = useCallback((gate: Gate) => {
    setCheckInNotice('');
    setCheckInGate(gate);
    setCheckInLocation(individual?.location ?? (TEST_PREFILL_ENABLED ? TEST_ENTRY.location : ''));
    setCheckInReason(individual?.reasonToEnter ?? (TEST_PREFILL_ENABLED ? TEST_ENTRY.reason : ''));
    setCheckInRoom(individual?.roomNumber ?? (TEST_PREFILL_ENABLED ? TEST_ENTRY.room : ''));
    const testExtras: Record<string, string> = { 'Vehicle Number': TEST_ENTRY.vehicleNumber };
    if (TEST_PREFILL_ENABLED) {
      customFieldNames(gate.fields).forEach((field) => {
        testExtras[field] = field.toLowerCase().includes('department') ? 'Computer Science' : 'Test Value';
      });
    }
    setCheckInExtras(TEST_PREFILL_ENABLED ? testExtras : {});
    setCheckInCamera(null);
    setCheckInSigOpen(false);
  }, [individual?.location, individual?.reasonToEnter, individual?.roomNumber]);

  const handleGateScanById = useCallback(async (gateId: string) => {
    const cachedGate = cachedGatesRef.current.get(gateId);
    if (cachedGate && !cachedGate.exitEnabled) {
      setCameraScanOpen(false);
      setScanBusyMessage('');
      setScanError('');
      openCheckInForm(cachedGate);
      void loadGateCheckIn(gateId)
        .then(({ gate, openEntry }) => {
          cachedGatesRef.current.set(gate.id, gate);
          if (openEntry) {
            setCheckInGate(null);
            setExitConfirm({ entry: openEntry, gateName: gate.name });
            return;
          }
          setCheckInGate((current) => (current?.id === gateId ? gate : current));
        })
        .catch(() => {});
      return;
    }

    setScanBusyMessage('QR detected! Opening gate...');
    try {
      const { gate, openEntry } = await loadGateCheckIn(gateId);
      cachedGatesRef.current.set(gate.id, gate);
      setCameraScanOpen(false);
      setScanBusyMessage('');
      setScanError('');
      if (openEntry) {
        setExitConfirm({ entry: openEntry, gateName: gate.name });
        return;
      }
      openCheckInForm(gate);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Scan failed';
      scannedLock.current = false;
      setScanBusyMessage('');
      setScanError(message);
      if (!cameraScanOpen) toast(message);
    }
  }, [cameraScanOpen, loadGateCheckIn, openCheckInForm, toast]);

  const handleEventScan = async (eventCode: string) => {
    setScanBusyMessage('QR detected! Verifying event pass...');
    try {
      const result = await scanEventQr({ eventCode });
      setCameraScanOpen(false);
      setScanBusyMessage('');
      setScanError('');
      setEventScanResult(result);
    } catch (e) {
      scannedLock.current = false;
      setScanBusyMessage('');
      setScanError(e instanceof Error ? e.message : 'Event scan failed');
    }
  };

  const handleCameraBarcode = async (raw: string) => {
    if (scannedLock.current) return;
    const target = parseQrTarget(raw);
    if (!target) {
      const now = Date.now();
      if (now - lastInvalidScanAt.current > 900) {
        lastInvalidScanAt.current = now;
        setScanError('Unrecognized QR code. Point at an IDYEE Gate or Event QR.');
      }
      return;
    }
    setScanError('');
    scannedLock.current = true;
    if (target.kind === 'gate') {
      await handleGateScanById(target.id);
    } else {
      await handleEventScan(target.code);
    }
  };

  useEffect(() => {
    if (!pendingGateId) return;
    setPendingGateId(null);
    if (Platform.OS === 'web') window.history.replaceState(null, '', '/');
    void handleGateScanById(pendingGateId);
  }, [handleGateScanById, pendingGateId, setPendingGateId]);

  const handleSubmitCheckIn = async () => {
    if (!checkInGate || checkInBusy) return;
    setCheckInBusy(true);
    try {
      const details = entryDetails(
        checkInGate, checkInLocation.trim() || individual?.location || '', checkInReason, checkInRoom, checkInExtras,
      );
      const res = await scanGateQr(checkInGate, details);
      if (res.action === 'FORM_UPDATED') {
        setCheckInGate(res.gate);
        setCheckInNotice('The gate fields changed. Review the updated form and submit again.');
        return;
      }
      let defaultsSaved = true;
      if (res.action === 'ENTRY_RECORDED') {
        try {
          await saveIndividualEntryDefaults(checkInReason, checkInRoom);
        } catch {
          defaultsSaved = false;
        }
      }
      setCheckInGate(null);
      if (res.action === 'EXIT_CONFIRMATION_REQUIRED') {
        setExitConfirm({ entry: res.entry, gateName: res.gate.name });
      } else {
        toast(defaultsSaved
          ? `${t('Entry recorded at')} • ${res.gate.name}`
          : t('Entry recorded, but Room Number and Reason were not saved to your profile'));
        setMobileTab('Home');
        await loadActivity(activityScope);
      }
    } catch (e) {
      setCheckInNotice(e instanceof Error ? e.message : 'Unable to record entry');
    } finally {
      setCheckInBusy(false);
    }
  };

  const handleCheckInBiometric = async () => {
    const res = await verifyBiometricIdentity();
    if (res.verified) {
      setCheckInExtras((prev) => ({ ...prev, Biometric: res.label }));
      toast(t('Biometric verified'));
    } else {
      toast(t('Biometric verification cancelled'));
    }
  };

  const initial = (individual?.name || 'U').slice(0, 1).toUpperCase();
  const profileFacePhoto = profileMediaDetails['Face Photo'];

  return (
    <View style={styles.outer}>
      <View style={styles.phoneShell}>
        {/* Mobile Gradient Header */}
        <LinearGradient colors={['#072748', colors.purple]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mobileTop}>
          <BrandLockup inverted compact />
          <Pressable onPress={openNotificationsModal} style={styles.bellBtn}>
            <Icon name="bell" size={18} color={colors.white} />
            {notifications.length > 0 ? <View style={styles.bellDot} /> : null}
          </Pressable>
        </LinearGradient>

        <View style={[styles.langStrip, mobileTab !== 'Home' || canGoBack ? styles.langStripSplit : null]}>
          {mobileTab !== 'Home' || canGoBack ? (
            <Pressable
              onPress={() => goBack()}
              style={({ pressed }) => [styles.backBtn, pressed ? { opacity: 0.78 } : null]}
            >
              <Icon name="back" size={14} color={colors.navy} />
              <Text style={styles.backBtnText}>{t('Back')}</Text>
            </Pressable>
          ) : null}
          <LanguageSwitcher variant="light" compact />
        </View>

        <ScrollView contentContainerStyle={styles.mobileBody}>
          {mobileTab === 'Home' ? (
            <>
              <LinearGradient
                colors={['#072748', colors.purple, '#2c6fb0']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.studentHero}
              >
                <View style={styles.heroRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.heroEyebrow}>{t('WELCOME BACK')}</Text>
                    <Text style={styles.heroName}>{individual?.name ?? t('User')} 👋</Text>
                    <Text style={styles.heroSub}>{t('Verified IDYEE user')}</Text>
                  </View>
                  <View style={styles.heroAvatar}>
                    {profileFacePhoto ? (
                      <Image source={{ uri: profileFacePhoto }} style={styles.avatarImage} resizeMode="cover" />
                    ) : (
                      <Text style={styles.heroAvatarText}>{initial}</Text>
                    )}
                  </View>
                </View>

                <View style={styles.passMini}>
                  <View>
                    <Text style={styles.passEyebrow}>{t('YOUR ENTRY PASS')}</Text>
                    <Text style={styles.passLabel}>{t('Active access pass')}</Text>
                  </View>
                  <Icon name="qr" size={30} color={colors.purple} />
                </View>
              </LinearGradient>

              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>{t('Quick actions')}</Text>
                <Text style={styles.sectionHint}>{t('Everything you need')}</Text>
              </View>

              <View style={styles.quickGrid}>
                <Pressable onPress={() => void openApprovedPasses()} style={styles.quickBtn}>
                  <Text style={styles.quickText}>{t('Approved Passes')}</Text>
                </Pressable>
                <Pressable onPress={openPassesModal} style={styles.quickBtn}>
                  <View style={[styles.quickIcon, { backgroundColor: colors.emeraldSoft }]}>
                    <Icon name="ticket" size={19} color={colors.emeraldInk} />
                  </View>
                  <Text style={styles.quickText}>{t('Request pass')}</Text>
                </Pressable>
              </View>

              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>{t('Recent activity')}</Text>
                <Pressable onPress={() => setMobileTab('Activity')}>
                  <Text style={[styles.sectionHint, { color: colors.purple, fontWeight: '700' }]}>{t('View all →')}</Text>
                </Pressable>
              </View>

              {activity.length ? (
                recentActivityWithOpenExit.map((e) => {
                  const canExit = !e.exitTime && e.gate?.exitEnabled;
                  return (
                    <View key={e.id} style={[styles.activityCard, canExit ? styles.activityCardWithExit : null]}>
                      <View style={styles.recentActivityRow}>
                        <View style={styles.activityIcon}>
                          <Icon name={e.exitTime ? 'logout' : 'login'} size={17} color={colors.emeraldInk} />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.activityTitle}>{e.gateName}</Text>
                          <Text style={styles.activitySub}>
                            {e.entryDate} · {e.entryTime}
                          </Text>
                        </View>
                      </View>
                      {canExit ? (
                        <Button
                          title={t('Exit')}
                          variant="danger"
                          icon="logout"
                          fullWidth
                          onPress={() => setExitConfirm({ entry: e, gateName: e.gateName })}
                          style={{ marginTop: 9 }}
                        />
                      ) : null}
                    </View>
                  );
                })
              ) : (
                <EmptyState text={t('Your gate activity will appear here.')} />
              )}
            </>
          ) : null}

          {mobileTab === 'Activity' ? (
            <>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>{t('Your activity')}</Text>
                <View style={styles.scopeRow}>
                  <Pressable
                    onPress={() => setActivityScope('all')}
                    style={[styles.scopeChip, activityScope === 'all' ? styles.scopeChipActive : null]}
                  >
                    <Text style={[styles.scopeText, activityScope === 'all' ? styles.scopeTextActive : null]}>{t('All Dates')}</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setActivityScope('today')}
                    style={[styles.scopeChip, activityScope === 'today' ? styles.scopeChipActive : null]}
                  >
                    <Text style={[styles.scopeText, activityScope === 'today' ? styles.scopeTextActive : null]}>{t('Today')}</Text>
                  </Pressable>
                </View>
              </View>

              {activity.length ? (
                activity.map((e) => {
                  const canExit = !e.exitTime && e.gate?.exitEnabled;
                  return (
                    <View key={e.id} style={styles.activityCard}>
                      <View style={styles.activityIcon}>
                        <Icon name={e.exitTime ? 'logout' : 'login'} size={17} color={colors.emeraldInk} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.activityTitle}>{e.gateName}</Text>
                        <Text style={styles.activitySub}>
                          {e.entryDate} · {t('Time')} {e.entryTime}
                          {e.exitTime ? ` · ${t('Exit')} ${e.exitTime}` : ''}
                        </Text>
                        {e.details?.['Reason to Enter'] || e.details?.['Room Number / House Number'] ? (
                          <Text style={styles.activitySub} numberOfLines={1}>
                            {[
                              e.details['Reason to Enter'] ? t(e.details['Reason to Enter']) : '',
                              e.details['Room Number / House Number'],
                            ].filter(Boolean).join(' • ')}
                          </Text>
                        ) : null}
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 5 }}>
                        {canExit ? (
                          <Button
                            title={t('Exit')}
                            variant="danger"
                            small
                            icon="logout"
                            onPress={() => setExitConfirm({ entry: e, gateName: e.gateName })}
                          />
                        ) : null}
                      </View>
                    </View>
                  );
                })
              ) : (
                <EmptyState text={t(activityScope === 'today' ? 'No gate entries recorded today.' : 'Your gate activity will appear here.')} />
              )}
            </>
          ) : null}

          {mobileTab === 'Profile' ? (
            <>
              <LinearGradient
                colors={['#072748', colors.purple, '#2c6fb0']}
                style={[styles.studentHero, { alignItems: 'center', marginBottom: 14 }]}
              >
                <View style={styles.profileAvatarLg}>
                  {profileFacePhoto ? (
                    <Image source={{ uri: profileFacePhoto }} style={styles.avatarImage} resizeMode="cover" />
                  ) : (
                    <Text style={styles.profileAvatarLgText}>{initial}</Text>
                  )}
                </View>
                <Text style={styles.heroName}>{individual?.name}</Text>
                <Text style={styles.heroSub}>{t('Verified IDYEE user')}</Text>
              </LinearGradient>

              <Card>
                <Text style={styles.cardHeading}>{t('Personal details')}</Text>
                <Text style={styles.detailRow}>{t('Name')}: <Text style={styles.bold}>{individual?.name}</Text></Text>
                <Text style={styles.detailRow}>{t('Mobile')}: <Text style={styles.bold}>{individual?.mobile}</Text></Text>
                <Text style={styles.detailRow}>{t('Location')}: <Text style={styles.bold}>{individual?.location || '\u2014'}</Text></Text>
                {Array.from(profileAdditionalDetails.entries()).map(([field, value]) => (
                  <Text key={field} style={styles.detailRow}>
                    {t(field)}: <Text style={styles.bold}>{t(value)}</Text>
                  </Text>
                ))}
                {Object.keys(profileMediaDetails).length ? (
                  <EntryMediaBadges details={profileMediaDetails} />
                ) : null}
                <Button
                  title={t('Edit profile')}
                  variant="green"
                  icon="edit"
                  onPress={() => {
                    setEditName(individual?.name ?? '');
                    setEditMobile(individual?.mobile ?? '');
                    setEditLocation(individual?.location ?? '');
                    setEditReasonToEnter(individual?.reasonToEnter ?? '');
                    setEditRoomNumber(individual?.roomNumber ?? '');
                    setEditProfileOpen(true);
                  }}
                  style={{ marginTop: 14 }}
                />
                <Button
                  title={t('Switch View / Logout')}
                  variant="ghost"
                  icon="logout"
                  onPress={() => void logout('welcome')}
                  style={{ marginTop: 8 }}
                />
                <Button
                  title={t('Delete Account')}
                  variant="danger"
                  icon="trash"
                  onPress={() => setDeleteAcctOpen(true)}
                  style={{ marginTop: 8 }}
                />
              </Card>
            </>
          ) : null}

          {mobileTab === 'More' ? (
            <Card>
              <Text style={styles.cardHeading}>{t('More services')}</Text>
              {MORE_ITEMS.map((item) => (
                <View key={item} style={styles.moreRow}>
                  <Text style={styles.moreLabel}>{t(item)}</Text>
                  <Button title={t('Open')} variant="secondary" small onPress={() => setInfoModal(item)} />
                </View>
              ))}
              <Button
                title={t('Switch View / Logout')}
                variant="ghost"
                icon="logout"
                fullWidth
                onPress={() => void logout('welcome')}
                style={{ marginTop: 14 }}
              />
            </Card>
          ) : null}
        </ScrollView>

        {/* Bottom Navigation Bar with floating center Scan button */}
        <View style={styles.bottomNav}>
          {(
            [
              { label: 'Home', icon: 'home' },
              { label: 'Activity', icon: 'clock' },
            ] as Array<{ label: 'Home' | 'Activity'; icon: IconName }>
          ).map((navItem) => {
            const active = mobileTab === navItem.label;
            return (
              <Pressable key={navItem.label} onPress={() => setMobileTab(navItem.label)} style={styles.navBtn}>
                <Icon name={navItem.icon} size={20} color={active ? colors.purple : '#9892aa'} />
                <Text style={[styles.navText, active ? { color: colors.purple } : null]}>{t(navItem.label)}</Text>
              </Pressable>
            );
          })}

          <Pressable onPress={() => void openCameraScanner()} style={styles.scanFab}>
            <Icon name="scan" size={25} color={colors.white} />
          </Pressable>

          {(
            [
              { label: 'Profile', icon: 'user' },
              { label: 'More', icon: 'menu' },
            ] as Array<{ label: 'Profile' | 'More'; icon: IconName }>
          ).map((navItem) => {
            const active = mobileTab === navItem.label;
            return (
              <Pressable key={navItem.label} onPress={() => setMobileTab(navItem.label)} style={styles.navBtn}>
                <Icon name={navItem.icon} size={20} color={active ? colors.purple : '#9892aa'} />
                <Text style={[styles.navText, active ? { color: colors.purple } : null]}>{t(navItem.label)}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Approved Passes Modal */}
      <ModalSheet
        visible={approvedPassesOpen}
        title={t('Approved Passes')}
        onClose={() => setApprovedPassesOpen(false)}
      >
        {passesLoading ? (
          <Text style={styles.activitySub}>{t('Loading approved passes...')}</Text>
        ) : passes.approvedPasses.length ? (
          passes.approvedPasses.map((pass) => (
            <View key={pass.id} style={styles.approvedPassCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.activityTitle}>{pass.event.name}</Text>
                <Text style={styles.activitySub}>{t('Event ID')}: {pass.event.eventCode}</Text>
                <Text style={styles.activitySub}>
                  {pass.event.startDate === pass.event.endDate
                    ? pass.event.startDate
                    : `${pass.event.startDate} \u2013 ${pass.event.endDate}`}
                </Text>
              </View>
              <Pill label={t('Approved')} tone="green" />
            </View>
          ))
        ) : (
          <EmptyState text={t('No approved event passes yet.')} />
        )}
      </ModalSheet>

      {/* Bottom Scan Camera Modal */}
      <ModalSheet
        visible={cameraScanOpen}
        title={t('Scan QR Code')}
        onClose={() => {
          setCameraScanOpen(false);
          setScanBusyMessage('');
          setScanError('');
          setCameraError('');
        }}
      >
        {cameraScanOpen && (Platform.OS === 'web' ? !cameraError : cameraPermission?.granted) ? (
          <>
            <View style={styles.cameraWrap}>
              <QrScannerView
                key={scannerKey}
                active={cameraScanOpen && !scanBusyMessage}
                onScanned={(data) => void handleCameraBarcode(data)}
                onError={(message) => {
                  scannedLock.current = false;
                  setScanBusyMessage('');
                  setCameraError(message);
                }}
              />
              <View pointerEvents="none" style={styles.scanOverlay}>
                {scanBusyMessage ? (
                  <View style={styles.scanBusyBadge}>
                    <ActivityIndicator size="small" color={colors.white} />
                    <Text style={styles.scanOverlayText}>{t(scanBusyMessage)}</Text>
                  </View>
                ) : (
                  <>
                    <View style={styles.scanFrame} />
                    <Text style={styles.scanOverlayText}>{t('Point camera at QR code')}</Text>
                  </>
                )}
              </View>
            </View>
            {scanError ? <NoticeBox text={t(scanError)} /> : null}
          </>
        ) : (
          <>
            {cameraError ? <NoticeBox text={t(cameraError)} /> : null}
            <Button
              title={t(cameraError ? 'Retry Camera Scanner' : 'Open Camera Scanner')}
              icon="camera"
              fullWidth
              onPress={() => void openCameraScanner()}
            />
          </>
        )}
      </ModalSheet>

      {/* Gate Check-In Form (Fixed fields + enabled optional features) */}
      <ModalSheet
        visible={Boolean(checkInGate)}
        title={checkInGate ? formatTranslated(language, 'checkInTitle', { gate: checkInGate.name }) : t('Check In')}
        onClose={() => setCheckInGate(null)}
      >
        {checkInGate ? (
          <>
            {checkInGate.organization ? <Text style={styles.detailRow}>{checkInGate.organization.org}</Text> : null}
            <Field label={t('Name')} value={individual?.name ?? ''} onChangeText={() => {}} editable={false} />
            <Field label={t('Number')} value={individual?.mobile ?? ''} onChangeText={() => {}} editable={false} />
            {isGateFieldEnabled(checkInGate, 'Location') ? (
              <Field label={t('Location')} value={checkInLocation} onChangeText={setCheckInLocation} placeholder={t('Your city / area')} />
            ) : null}
            {isGateFieldEnabled(checkInGate, 'Reason to Enter') ? (
              <SelectField
                label={t('Reason to Enter')}
                value={checkInReason}
                onChange={setCheckInReason}
                options={REASON_TO_ENTER_OPTIONS}
                formatOption={t}
                placeholder={t('Select a reason')}
                allowCustom
                customPlaceholder={t('Type a custom reason')}
              />
            ) : null}
            {isGateFieldEnabled(checkInGate, 'Room Number / House Number') ? (
              <Field label={t('Room Number / House Number')} value={checkInRoom} onChangeText={setCheckInRoom} placeholder={t('e.g. A-204')} />
            ) : null}

            {(checkInGate.fields || []).includes('Vehicle Number') ? (
              <Field
                label={t('Vehicle Number')}
                value={checkInExtras['Vehicle Number'] ?? ''}
                onChangeText={(v) => setCheckInExtras((prev) => ({ ...prev, 'Vehicle Number': v }))}
                placeholder={t('e.g. MH-02-AB-1234')}
                autoCapitalize="characters"
              />
            ) : null}

            {customFields.map((field) => (
                <Field
                  key={field}
                  label={t(field)}
                  value={typeof checkInExtras[field] === 'string' ? checkInExtras[field] : ''}
                  onChangeText={(v) => setCheckInExtras((prev) => ({ ...prev, [field]: v }))}
                  placeholder={formatTranslated(language, 'enterField', { field })}
                />
              ))}

            {(checkInGate.fields || []).includes('Biometric') ? (
              <CaptureActionField
                label="Biometric"
                value={checkInExtras.Biometric ?? ''}
                icon="shield"
                onPress={() => void handleCheckInBiometric()}
              />
            ) : null}

            {(checkInGate.fields || []).includes('Face Photo') ? (
              <CaptureActionField
                label="Face Photo"
                value={checkInExtras['Face Photo'] ?? ''}
                icon="camera"
                onPress={() => setCheckInCamera('Face Photo')}
              />
            ) : null}

            {(checkInGate.fields || []).includes('Vehicle Photo') ? (
              <CaptureActionField
                label="Vehicle Photo"
                value={checkInExtras['Vehicle Photo'] ?? ''}
                icon="camera"
                onPress={() => setCheckInCamera('Vehicle Photo')}
              />
            ) : null}

            {(checkInGate.fields || []).includes('Signature') ? (
              <CaptureActionField
                label="Signature"
                value={checkInExtras.Signature ?? ''}
                icon="edit"
                isSignature
                onPress={() => setCheckInSigOpen(true)}
              />
            ) : null}

            {checkInNotice ? <NoticeBox text={t(checkInNotice)} /> : null}
            <Button
              title={t('Submit Entry')}
              variant="green"
              fullWidth
              loading={checkInBusy}
              onPress={() => void handleSubmitCheckIn()}
              style={{ marginTop: 12 }}
            />
          </>
        ) : null}
      </ModalSheet>

      <CameraCaptureModal
        visible={Boolean(checkInCamera)}
        title={checkInCamera === 'Face Photo' ? 'Capture Face Photo' : 'Capture Vehicle Photo'}
        facing={checkInCamera === 'Face Photo' ? 'front' : 'back'}
        onClose={() => setCheckInCamera(null)}
        onCapture={(uri) => {
          if (checkInCamera) {
            setCheckInExtras((prev) => ({ ...prev, [checkInCamera]: uri }));
            toast(t('Photo captured'));
          }
        }}
      />

      <SignaturePadModal
        visible={checkInSigOpen}
        onClose={() => setCheckInSigOpen(false)}
        onSave={(sig) => {
          setCheckInExtras((prev) => ({ ...prev, Signature: sig }));
          toast(t('Signature saved'));
        }}
      />

      {/* Exit Confirmation */}
      <ModalSheet visible={Boolean(exitConfirm)} title={t('Exit Confirmation')} onClose={() => setExitConfirm(null)}>
        {exitConfirm ? (
          <>
            <Text style={styles.detailRow}>
              {t('Existing entry found at')} <Text style={styles.bold}>{exitConfirm.gateName}</Text>.
            </Text>
            <Text style={styles.detailRow}>{t('Entry time')}: {exitConfirm.entry.entryTime}</Text>
            <Button
              title={t('Confirm Exit')}
              variant="danger"
              fullWidth
              onPress={async () => {
                await confirmIndividualExit(exitConfirm.entry.id);
                setExitConfirm(null);
                toast(t('Exit time recorded'));
                setMobileTab('Activity');
                await loadActivity(activityScope);
              }}
              style={{ marginTop: 14 }}
            />
          </>
        ) : null}
      </ModalSheet>

      {/* Event Scan Verification Result */}
      <ModalSheet
        visible={Boolean(eventScanResult)}
        title={t(eventScanResult?.verified ? 'Participant Verified' : 'Entry Not Verified')}
        onClose={() => setEventScanResult(null)}
      >
        {eventScanResult ? (
          <View style={{ gap: 8 }}>
            <Pill label={t(eventScanResult.verified ? 'Approved' : 'Denied')} tone={eventScanResult.verified ? 'green' : 'rose'} />
            {eventScanResult.participantName ? <Text style={styles.bold}>{eventScanResult.participantName}</Text> : null}
            {eventScanResult.eventName ? <Text style={styles.detailRow}>{eventScanResult.eventName}</Text> : null}
            <Text style={styles.detailRow}>{t(eventScanResult.message)}</Text>
            <Button title={t('OK')} fullWidth onPress={() => setEventScanResult(null)} style={{ marginTop: 10 }} />
          </View>
        ) : null}
      </ModalSheet>

      {/* Event Registration / Passes Modal */}
      <ModalSheet
        visible={passModalOpen}
        title={loadedEvent ? `${loadedEvent.name} • ${t('Registration')}` : t('Event Passes & Registration')}
        onClose={() => setPassModalOpen(false)}
      >
        {!loadedEvent ? (
          <>
            <Field label={t('Enter Event ID')} value={passCode} onChangeText={setPassCode} placeholder="e.g. UBUNTU26" autoCapitalize="characters" />
            <Button
              title={t('Continue')}
              fullWidth
              onPress={async () => {
                try {
                  const ev = await lookupEventByCode(passCode);
                  setLoadedEvent(ev);
                  const initialForm: Record<string, string> = {};
                  ev.fields.forEach((f) => {
                    const normalizedField = f.trim().toLowerCase();
                    initialForm[f] =
                      normalizedField === 'name' || normalizedField === 'full name'
                        ? individual?.name ?? (TEST_PREFILL_ENABLED ? TEST_INDIVIDUAL.name : '')
                        : normalizedField === 'number' || normalizedField === 'mobile'
                          ? individual?.mobile ?? (TEST_PREFILL_ENABLED ? TEST_INDIVIDUAL.mobile : '')
                          : TEST_PREFILL_ENABLED && normalizedField.includes('email')
                            ? 'rahul.sharma@example.com'
                            : TEST_PREFILL_ENABLED && normalizedField.includes('college')
                              ? 'Sunshine College'
                              : TEST_PREFILL_ENABLED && normalizedField.includes('department')
                                ? 'Computer Science'
                                : TEST_PREFILL_ENABLED && normalizedField.includes('roll')
                                  ? 'CS-204'
                                  : TEST_PREFILL_ENABLED ? 'Test Value' : '';
                  });
                  setRegForm(initialForm);
                } catch (e) {
                  toast(e instanceof Error ? e.message : t('Event ID not found'));
                }
              }}
              style={{ marginTop: 8, marginBottom: 14 }}
            />

            {pendingPassRequests.length > 0 ? (
              <>
                <Text style={[styles.cardHeading, { marginTop: 10 }]}>{t('Pending Requests')}</Text>
                {pendingPassRequests.map((r) => (
                  <View key={r.id} style={styles.activityCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityTitle}>{r.event.name}</Text>
                      <Text style={styles.activitySub}>{r.event.eventCode}</Text>
                    </View>
                    <Pill label={t('Pending')} tone="amber" />
                  </View>
                ))}
              </>
            ) : null}
          </>
        ) : (
          <>
            <Button
              title={t('Back')}
              icon="back"
              variant="ghost"
              small
              onPress={() => setLoadedEvent(null)}
              style={{ alignSelf: 'flex-start', marginBottom: 8 }}
            />
            {loadedEvent.fields.map((f) => (
              <Field
                key={f}
                label={t(f)}
                value={regForm[f] ?? ''}
                onChangeText={(v) => setRegForm((prev) => ({ ...prev, [f]: v }))}
                placeholder={formatTranslated(language, 'enterField', { field: f })}
              />
            ))}
            <Button
              title={t('Send Request')}
              variant="green"
              fullWidth
              onPress={async () => {
                try {
                  await sendEventRequest(loadedEvent.id, regForm);
                  setPassModalOpen(false);
                  toast(t('Request sent to Admin'));
                } catch (e) {
                  toast(e instanceof Error ? e.message : t('Unable to send request'));
                }
              }}
              style={{ marginTop: 10 }}
            />
          </>
        )}
      </ModalSheet>

      {/* Edit Profile Modal */}
      <ModalSheet visible={editProfileOpen} title={t('Edit Profile')} onClose={() => setEditProfileOpen(false)}>
        <Field label={t('Name')} value={editName} onChangeText={setEditName} />
        <Field label={t('Mobile Number')} value={editMobile} onChangeText={setEditMobile} keyboardType="phone-pad" />
        <Field label={t('Location')} value={editLocation} onChangeText={setEditLocation} />
        <SelectField
          label={t('Default Reason to Enter')}
          value={editReasonToEnter}
          onChange={setEditReasonToEnter}
          options={REASON_TO_ENTER_OPTIONS}
          formatOption={t}
          placeholder={t('Select a reason')}
          allowCustom
          customPlaceholder={t('Type a custom reason')}
        />
        <Field
          label={t('Room Number / House Number')}
          value={editRoomNumber}
          onChangeText={setEditRoomNumber}
          placeholder={t('e.g. A-204')}
        />
        <NoticeBox text={t('Changing mobile requires OTP verification in production.')} />
        <Button
          title={t('Save Changes')}
          fullWidth
          onPress={async () => {
            await updateIndividualProfile(editName, editMobile, editLocation, editReasonToEnter, editRoomNumber);
            setEditProfileOpen(false);
            toast(t('Profile updated'));
          }}
        />
      </ModalSheet>

      {/* Delete Account Confirmation Modal */}
      <ModalSheet visible={deleteAcctOpen} title={t('Delete Account')} onClose={() => setDeleteAcctOpen(false)}>
        <Text style={styles.detailRow}>
          {t('Are you sure you want to permanently delete your account')} ({individual?.name || individual?.mobile})? {t('This cannot be undone.')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title={t('Cancel')} variant="secondary" onPress={() => setDeleteAcctOpen(false)} style={{ flex: 1 }} />
          <Button
            title={t('Delete Account')}
            variant="danger"
            loading={deleteAcctBusy}
            onPress={async () => {
              setDeleteAcctBusy(true);
              try {
                await deleteAccount();
                setDeleteAcctOpen(false);
                toast(t('Account deleted'));
              } catch (e) {
                toast(e instanceof Error ? e.message : t('Unable to delete account'));
              } finally {
                setDeleteAcctBusy(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      {/* Notifications Modal (only accepted pass approvals) */}
      <ModalSheet visible={notifOpen} title={t('Notification')} onClose={() => setNotifOpen(false)}>
        {notifications.length ? (
          notifications.map((n) => (
            <View key={n.id} style={styles.activityCard}>
              <View style={styles.activityIcon}>
                <Icon name="bell" size={17} color={colors.emeraldInk} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.activityTitle}>{n.title}</Text>
                <Text style={styles.activitySub}>{n.body}</Text>
                <Text style={[styles.activitySub, { fontSize: 10, marginTop: 3 }]}>{n.createdAt.slice(0, 10)}</Text>
              </View>
            </View>
          ))
        ) : (
          <EmptyState text={t('No notifications yet')} />
        )}
      </ModalSheet>

      {/* Info / Support Modal */}
      <ModalSheet visible={Boolean(infoModal)} title={infoModal ? t(infoModal) : ''} onClose={() => setInfoModal(null)}>
        {infoModal === 'Report an Issue' || infoModal === 'Chat with Support' ? (
          <>
            <Field label={t('How can we help?')} value={issueMsg} onChangeText={setIssueMsg} placeholder={t('Describe your issue...')} multiline />
            <Button
              title={t('Submit')}
              fullWidth
              onPress={async () => {
                if (issueMsg.trim().length < 5) {
                  toast(t('Enter a short message'));
                  return;
                }
                await submitSupportIssue(infoModal, issueMsg.trim(), individual?.mobile ?? '');
                setIssueMsg(TEST_PREFILL_ENABLED ? 'Testing the individual support form from the demo app.' : '');
                setInfoModal(null);
                toast(t('Submitted to IDYEE support'));
              }}
              style={{ marginTop: 10 }}
            />
          </>
        ) : (
          <>
            <Text style={styles.detailRow}>{infoModal ? t(infoModal) : ''} — {t('Information will appear here before Play Store release.')}</Text>
            <Button title={t('Close')} fullWidth onPress={() => setInfoModal(null)} style={{ marginTop: 12 }} />
          </>
        )}
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: '#e4edf7',
    alignItems: 'center',
  },
  phoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    backgroundColor: '#f5f9fe',
    overflow: 'hidden',
  },
  mobileTop: {
    paddingHorizontal: 18,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langStrip: {
    backgroundColor: '#e7f0fc',
    borderBottomWidth: 1,
    borderBottomColor: '#d1e1f6',
    paddingHorizontal: 16,
    paddingVertical: 7,
    alignItems: 'flex-end',
  },
  langStripSplit: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    borderWidth: 1,
    borderColor: '#cfe0f4',
  },
  backBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
  },
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  bellDot: {
    position: 'absolute',
    top: 7,
    right: 7,
    width: 8,
    height: 8,
    borderRadius: 99,
    backgroundColor: '#34d399',
    borderWidth: 1.5,
    borderColor: '#072748',
  },
  mobileBody: {
    padding: 16,
    paddingBottom: 96,
  },
  studentHero: {
    borderRadius: 22,
    padding: 20,
    ...cardShadow,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroEyebrow: {
    color: '#cde0f6',
    fontSize: 9.5,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  heroName: {
    color: colors.white,
    fontSize: 21,
    fontWeight: '800',
    marginTop: 4,
  },
  heroSub: {
    color: '#dbe8f9',
    fontSize: 11.5,
    marginTop: 2,
  },
  heroAvatar: {
    width: 44,
    height: 44,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  heroAvatarText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 18,
  },
  profileAvatarLg: {
    width: 72,
    height: 72,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.24)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  profileAvatarLgText: {
    color: colors.white,
    fontWeight: '800',
    fontSize: 28,
  },
  passMini: {
    marginTop: 18,
    backgroundColor: colors.surface,
    borderRadius: 15,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  passEyebrow: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#928aa9',
    letterSpacing: 1,
  },
  passLabel: {
    fontSize: 13.5,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 2,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.navy,
  },
  sectionHint: {
    fontSize: 11.5,
    color: colors.muted,
  },
  quickGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  quickBtn: {
    width: '48%',
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#efedf6',
    borderRadius: 15,
    padding: 12,
    ...cardShadow,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
  },
  activityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: '#eeecf5',
    borderRadius: 15,
    padding: 12,
    marginVertical: 4,
  },
  approvedPassCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#f7fafe',
    borderWidth: 1,
    borderColor: '#dce8f5',
    borderRadius: 14,
    padding: 12,
    marginVertical: 5,
  },
  activityCardWithExit: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  recentActivityRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: colors.emeraldSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
  },
  activitySub: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 2,
  },
  scopeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  scopeChip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: colors.surface,
  },
  scopeChipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  scopeText: {
    fontSize: 11.5,
    fontWeight: '600',
    color: colors.muted,
  },
  scopeTextActive: {
    color: colors.white,
  },
  cardHeading: {
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.navy,
    marginBottom: 8,
  },
  detailRow: {
    fontSize: 13.5,
    color: colors.ink,
    marginVertical: 3,
  },
  bold: {
    fontWeight: '700',
    color: colors.navy,
  },
  moreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  moreLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: colors.navy,
  },
  bottomNav: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 68,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#e1eaf4',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 6,
  },
  navBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 58,
  },
  navText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#9892aa',
  },
  scanFab: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.purple,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    borderWidth: 4,
    borderColor: '#faf9ff',
    ...cardShadow,
  },
  cameraWrap: {
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 12,
    backgroundColor: '#111',
    position: 'relative',
  },
  scanOverlay: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  scanFrame: {
    width: 170,
    height: 170,
    borderRadius: 18,
    borderWidth: 3,
    borderColor: '#5da0e5',
    backgroundColor: 'rgba(108, 74, 240, 0.08)',
  },
  scanOverlayText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
    backgroundColor: 'rgba(17, 17, 27, 0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 99,
    overflow: 'hidden',
  },
  scanBusyBadge: {
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(7, 39, 72, 0.85)',
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
  },
});
