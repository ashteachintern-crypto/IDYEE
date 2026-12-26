import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { customFieldNames, entryDetails, parseQrTarget } from '../gateCheckIn';
import { cardShadow, colors, REASON_TO_ENTER_OPTIONS } from '../theme';
import type { EntryRecord, EventItem, Gate, IndividualPassSummary } from '../types';
import { BrandLockup, Icon, type IconName } from '../components/Icon';
import { Button, Card, EmptyState, Field, ModalSheet, NoticeBox, Pill, SelectField } from '../components/UI';
import {
  CameraCaptureModal,
  CaptureActionField,
  SignaturePadModal,
  verifyBiometricIdentity,
} from '../components/CaptureModals';
import {
  downloadQrPosterPng,
  QrLabeledFrame,
  type QrModeType,
  useQrDownloadRef,
} from '../components/QrDownload';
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
    refreshIndividualActivity,
    pendingGateId,
    setPendingGateId,
    loadGateCheckIn,
    loadAvailableEventsForScanner,
    loadIndividualPasses,
    scanGateQr,
    confirmIndividualExit,
    lookupEventByCode,
    sendEventRequest,
    scanEventQr,
    updateIndividualProfile,
    saveIndividualEntryDefaults,
    deleteAccount,
    submitSupportIssue,
    logout,
    toast,
  } = useApp();

  const [activityScope, setActivityScope] = useState<'all' | 'today'>('all');
  const [activity, setActivity] = useState<EntryRecord[]>([]);
  const [passes, setPasses] = useState<IndividualPassSummary>({ approvedPasses: [], requests: [] });

  const [scanModalOpen, setScanModalOpen] = useState(false);
  const [scanModalTab, setScanModalTab] = useState<'qr' | 'camera'>('qr');
  const [qrMode, setQrMode] = useState<QrModeType>('app');
  const [qrDownloading, setQrDownloading] = useState(false);
  const userQrRef = useQrDownloadRef();
  const [useCamera, setUseCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const scannedLock = useRef(false);
  const [permission, requestPermission] = useCameraPermissions();
  const scanLineProgress = useRef(new Animated.Value(0)).current;
  const [availableEvents, setAvailableEvents] = useState<EventItem[]>([]);
  const [eventScanOpen, setEventScanOpen] = useState(false);
  const [selectedScanEventId, setSelectedScanEventId] = useState<string>('');

  useEffect(() => {
    if (!scanModalOpen || scanModalTab !== 'camera' || !useCamera) {
      scanLineProgress.setValue(0);
      return;
    }

    const scanAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(scanLineProgress, {
          toValue: 1,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(scanLineProgress, {
          toValue: 0,
          duration: 1400,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    scanAnimation.start();

    return () => scanAnimation.stop();
  }, [scanLineProgress, scanModalOpen, scanModalTab, useCamera]);

  const [exitConfirm, setExitConfirm] = useState<{ entry: EntryRecord; gateName: string } | null>(null);
  const [eventScanResult, setEventScanResult] = useState<{ verified: boolean; participantName?: string; eventName?: string; message: string } | null>(null);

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

  const [infoModal, setInfoModal] = useState<string | null>(null);
  const [issueMsg, setIssueMsg] = useState(TEST_PREFILL_ENABLED ? 'Testing the individual support form from the demo app.' : '');

  const loadActivity = useCallback(
    async (scope: 'all' | 'today' = activityScope) => {
      try {
        setActivity(await refreshIndividualActivity(scope));
      } catch (e) {
        toast(e instanceof Error ? e.message : 'Unable to load activity');
      }
    },
    [activityScope, refreshIndividualActivity, toast],
  );

  useEffect(() => {
    void loadActivity(activityScope);
  }, [activityScope, loadActivity]);

  const activeExitEntry = activity.find((entry) => !entry.exitTime && entry.gate?.exitEnabled) ?? null;
  const recentActivity = activity.slice(0, 3);
  const recentActivityWithOpenExit = activeExitEntry && !recentActivity.some((entry) => entry.id === activeExitEntry.id)
    ? [activeExitEntry, ...recentActivity.slice(0, 2)]
    : recentActivity;

  const startCameraScanner = async () => {
    setCameraError('');
    try {
      const res = permission?.granted ? permission : await requestPermission();
      if (res?.granted) {
        setUseCamera(true);
      } else {
        setUseCamera(false);
        setCameraError('Camera permission denied. Please allow camera access to scan QR codes.');
      }
    } catch {
      setUseCamera(false);
      setCameraError('Camera is not available on this device/browser.');
    }
  };

  const openScanner = async (initialTab: 'qr' | 'camera' = 'qr') => {
    scannedLock.current = false;
    setCameraError('');
    setScanModalTab(initialTab);
    setUseCamera(initialTab === 'camera');
    setScanModalOpen(true);
    if (initialTab === 'camera') {
      void startCameraScanner();
    }
    try {
      const eList = await loadAvailableEventsForScanner();
      setAvailableEvents(eList);
      if (eList[0]) setSelectedScanEventId(eList[0].id);
    } catch {
      // ignore loader error cleanly
    }
  };

  const userQrValue =
    qrMode === 'app'
      ? `idyee://user/${encodeURIComponent(individual?.id || individual?.mobile || 'demo')}`
      : `https://idyee.vercel.app/scan/user/${encodeURIComponent(individual?.id || individual?.mobile || 'demo')}`;

  const handleDownloadUserQr = async () => {
    setQrDownloading(true);
    try {
      await downloadQrPosterPng({
        containerRef: userQrRef,
        value: userQrValue,
        title: individual?.name || 'IDYEE User',
        subtitle: individual?.mobile ? `Mobile: ${individual.mobile}` : 'Verified IDYEE Pass',
        qrType: qrMode,
      });
      toast(`QR downloaded (${qrMode === 'app' ? 'For IDYEE App' : 'For Browser'})`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not download QR');
    } finally {
      setQrDownloading(false);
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

  const handleGateScanById = useCallback(async (gateId: string) => {
    setScanModalOpen(false);
    setUseCamera(false);
    try {
      const { gate, openEntry } = await loadGateCheckIn(gateId);
      if (openEntry) {
        setExitConfirm({ entry: openEntry, gateName: gate.name });
        return;
      }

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
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Scan failed');
    }
  }, [individual?.location, individual?.reasonToEnter, individual?.roomNumber, loadGateCheckIn, toast]);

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
          ? `Entry recorded at ${res.gate.name}`
          : 'Entry recorded, but Room Number and Reason were not saved to your profile');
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
      toast('Biometric verified');
    } else {
      toast('Biometric verification cancelled');
    }
  };

  const handleEventScan = async (params: { eventId?: string; eventCode?: string }) => {
    try {
      const res = await scanEventQr(params);
      setEventScanOpen(false);
      setScanModalOpen(false);
      setEventScanResult(res);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Event scan failed');
    }
  };

  const handleCameraBarcode = async (raw: string) => {
    if (scannedLock.current) return;
    const target = parseQrTarget(raw);
    if (!target) {
      toast('Unrecognized QR code');
      return;
    }
    scannedLock.current = true;
    if (target.kind === 'gate') {
      await handleGateScanById(target.id);
    } else {
      await handleEventScan({ eventCode: target.code });
    }
  };

  const handleEnableCamera = async () => {
    await startCameraScanner();
  };

  const initial = (individual?.name || 'U').slice(0, 1).toUpperCase();

  return (
    <View style={styles.outer}>
      <View style={styles.phoneShell}>
        {/* Mobile Gradient Header */}
        <LinearGradient colors={['#072748', colors.purple]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.mobileTop}>
          <BrandLockup inverted compact />
          <Pressable onPress={() => toast('No new notifications')} style={styles.bellBtn}>
            <Icon name="bell" size={18} color={colors.white} />
          </Pressable>
        </LinearGradient>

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
                    <Text style={styles.heroEyebrow}>WELCOME BACK</Text>
                    <Text style={styles.heroName}>{individual?.name ?? 'User'} 👋</Text>
                    <Text style={styles.heroSub}>Verified IDYEE user</Text>
                  </View>
                  <View style={styles.heroAvatar}>
                    <Text style={styles.heroAvatarText}>{initial}</Text>
                  </View>
                </View>

                <View style={styles.passMini}>
                  <View>
                    <Text style={styles.passEyebrow}>YOUR ENTRY PASS</Text>
                    <Text style={styles.passLabel}>Active access pass</Text>
                  </View>
                  <Icon name="qr" size={30} color={colors.purple} />
                </View>
              </LinearGradient>

              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Quick actions</Text>
                <Text style={styles.sectionHint}>Everything you need</Text>
              </View>

              <View style={styles.quickGrid}>
                <Pressable onPress={() => void openScanner('qr')} style={styles.quickBtn}>
                  <View style={[styles.quickIcon, { backgroundColor: colors.lavender }]}>
                    <Icon name="scan" size={19} color={colors.purple} />
                  </View>
                  <Text style={styles.quickText}>Scan QR</Text>
                </Pressable>
                <Pressable onPress={openPassesModal} style={styles.quickBtn}>
                  <View style={[styles.quickIcon, { backgroundColor: colors.emeraldSoft }]}>
                    <Icon name="ticket" size={19} color={colors.emeraldInk} />
                  </View>
                  <Text style={styles.quickText}>Request pass</Text>
                </Pressable>
              </View>

              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Recent activity</Text>
                <Pressable onPress={() => setMobileTab('Activity')}>
                  <Text style={[styles.sectionHint, { color: colors.purple, fontWeight: '700' }]}>View all →</Text>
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
                        <Pill label={e.exitTime ? 'Exited' : 'Inside'} tone={e.exitTime ? 'gray' : 'green'} />
                      </View>
                      {canExit ? (
                        <Button
                          title="Exit"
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
                <EmptyState text="Your gate activity will appear here." />
              )}
            </>
          ) : null}

          {mobileTab === 'Activity' ? (
            <>
              <View style={styles.sectionTitleRow}>
                <Text style={styles.sectionTitle}>Your activity</Text>
                <View style={styles.scopeRow}>
                  <Pressable
                    onPress={() => setActivityScope('all')}
                    style={[styles.scopeChip, activityScope === 'all' ? styles.scopeChipActive : null]}
                  >
                    <Text style={[styles.scopeText, activityScope === 'all' ? styles.scopeTextActive : null]}>All Dates</Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setActivityScope('today')}
                    style={[styles.scopeChip, activityScope === 'today' ? styles.scopeChipActive : null]}
                  >
                    <Text style={[styles.scopeText, activityScope === 'today' ? styles.scopeTextActive : null]}>Today</Text>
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
                          {e.entryDate} · Time {e.entryTime}
                          {e.exitTime ? ` · Exit ${e.exitTime}` : ''}
                        </Text>
                        {e.details?.['Reason to Enter'] || e.details?.['Room Number / House Number'] ? (
                          <Text style={styles.activitySub} numberOfLines={1}>
                            {[e.details['Reason to Enter'], e.details['Room Number / House Number']].filter(Boolean).join(' • ')}
                          </Text>
                        ) : null}
                      </View>
                      <View style={{ alignItems: 'flex-end', gap: 5 }}>
                        <Pill label={e.exitTime ? 'Exited' : 'Inside'} tone={e.exitTime ? 'gray' : 'green'} />
                        {canExit ? (
                          <Button
                            title="Exit"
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
                <EmptyState text={activityScope === 'today' ? 'No gate entries recorded today.' : 'Your gate activity will appear here.'} />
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
                  <Text style={styles.profileAvatarLgText}>{initial}</Text>
                </View>
                <Text style={styles.heroName}>{individual?.name}</Text>
                <Text style={styles.heroSub}>Verified IDYEE user</Text>
              </LinearGradient>

              <Card>
                <Text style={styles.cardHeading}>Personal details</Text>
                <Text style={styles.detailRow}>Name: <Text style={styles.bold}>{individual?.name}</Text></Text>
                <Text style={styles.detailRow}>Mobile: <Text style={styles.bold}>{individual?.mobile}</Text></Text>
                <Text style={styles.detailRow}>Location: <Text style={styles.bold}>{individual?.location || '—'}</Text></Text>
                <Text style={styles.detailRow}>
                  Reason to Enter: <Text style={styles.bold}>{individual?.reasonToEnter || '—'}</Text>
                </Text>
                <Text style={styles.detailRow}>
                  Room Number / House Number: <Text style={styles.bold}>{individual?.roomNumber || '—'}</Text>
                </Text>
                <Button
                  title="Edit profile"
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
                  title="Switch View / Logout"
                  variant="ghost"
                  icon="logout"
                  onPress={() => void logout('welcome')}
                  style={{ marginTop: 8 }}
                />
                <Button
                  title="Delete Account"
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
              <Text style={styles.cardHeading}>More services</Text>
              {MORE_ITEMS.map((item) => (
                <View key={item} style={styles.moreRow}>
                  <Text style={styles.moreLabel}>{item}</Text>
                  <Button title="Open" variant="secondary" small onPress={() => setInfoModal(item)} />
                </View>
              ))}
              <Button
                title="Switch View / Logout"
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
          ).map((t) => {
            const active = mobileTab === t.label;
            return (
              <Pressable key={t.label} onPress={() => setMobileTab(t.label)} style={styles.navBtn}>
                <Icon name={t.icon} size={20} color={active ? colors.purple : '#9892aa'} />
                <Text style={[styles.navText, active ? { color: colors.purple } : null]}>{t.label}</Text>
              </Pressable>
            );
          })}

          <Pressable onPress={() => void openScanner('camera')} style={styles.scanFab}>
            <Icon name="scan" size={25} color={colors.white} />
          </Pressable>

          {(
            [
              { label: 'Profile', icon: 'user' },
              { label: 'More', icon: 'menu' },
            ] as Array<{ label: 'Profile' | 'More'; icon: IconName }>
          ).map((t) => {
            const active = mobileTab === t.label;
            return (
              <Pressable key={t.label} onPress={() => setMobileTab(t.label)} style={styles.navBtn}>
                <Icon name={t.icon} size={20} color={active ? colors.purple : '#9892aa'} />
                <Text style={[styles.navText, active ? { color: colors.purple } : null]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* QR Pass & Scanner Modal */}
      <ModalSheet
        visible={scanModalOpen}
        title={scanModalTab === 'qr' ? 'My QR Code' : 'Scan QR Code'}
        onClose={() => {
          setUseCamera(false);
          setCameraError('');
          setScanModalOpen(false);
        }}
      >
        <View style={styles.modalTabRow}>
          <Pressable
            onPress={() => {
              setUseCamera(false);
              setScanModalTab('qr');
            }}
            style={[styles.modalTabBtn, scanModalTab === 'qr' ? styles.modalTabBtnActive : null]}
          >
            <Text style={[styles.modalTabText, scanModalTab === 'qr' ? styles.modalTabTextActive : null]}>
              QR Code
            </Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setScanModalTab('camera');
              void startCameraScanner();
            }}
            style={[styles.modalTabBtn, scanModalTab === 'camera' ? styles.modalTabBtnActive : null]}
          >
            <Text style={[styles.modalTabText, scanModalTab === 'camera' ? styles.modalTabTextActive : null]}>
              Scan Camera
            </Text>
          </Pressable>
        </View>

        {scanModalTab === 'qr' ? (
          <View style={styles.qrPanel}>
            <View style={[styles.scopeRow, { justifyContent: 'center', marginBottom: 12 }]}>
              <Pressable
                onPress={() => setQrMode('app')}
                style={[styles.scopeChip, qrMode === 'app' ? styles.scopeChipActive : null]}
              >
                <Text style={[styles.scopeText, qrMode === 'app' ? styles.scopeTextActive : null]}>
                  For App
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setQrMode('browser')}
                style={[styles.scopeChip, qrMode === 'browser' ? styles.scopeChipActive : null]}
              >
                <Text style={[styles.scopeText, qrMode === 'browser' ? styles.scopeTextActive : null]}>
                  For Browser
                </Text>
              </Pressable>
            </View>

            <QrLabeledFrame
              value={userQrValue}
              size={180}
              qrType={qrMode}
              label={individual?.name || 'IDYEE User'}
              containerRef={userQrRef}
            />

            {individual?.mobile ? (
              <Text style={styles.qrMetaText}>Mobile: {individual.mobile}</Text>
            ) : null}

            <Button
              title="Download QR"
              variant="green"
              icon="download"
              fullWidth
              loading={qrDownloading}
              onPress={() => void handleDownloadUserQr()}
              style={{ marginTop: 14 }}
            />
            <Button
              title="Open Camera Scanner"
              variant="secondary"
              icon="camera"
              fullWidth
              onPress={() => {
                setScanModalTab('camera');
                void startCameraScanner();
              }}
              style={{ marginTop: 8 }}
            />
          </View>
        ) : (
          <>
            {useCamera && permission?.granted ? (
              <View style={styles.cameraWrap}>
                <CameraView
                  style={{ flex: 1 }}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={({ data }) => void handleCameraBarcode(data)}
                />
                <View pointerEvents="none" style={styles.scanOverlay}>
                  <View style={styles.scanFrame}>
                    <Animated.View
                      style={[
                        styles.scanLine,
                        {
                          transform: [
                            {
                              translateY: scanLineProgress.interpolate({
                                inputRange: [0, 1],
                                outputRange: [0, 136],
                              }),
                            },
                          ],
                        },
                      ]}
                    />
                  </View>
                  <Text style={styles.scanOverlayText}>Point camera at QR code</Text>
                </View>
              </View>
            ) : (
              <>
                {cameraError ? <NoticeBox text={cameraError} /> : null}
                <Button
                  title={cameraError ? 'Retry Camera Scanner' : 'Open Camera Scanner'}
                  icon="camera"
                  fullWidth
                  onPress={() => void handleEnableCamera()}
                  style={{ marginBottom: 4, marginTop: cameraError ? 8 : 0 }}
                />
              </>
            )}
          </>
        )}
      </ModalSheet>

      <ModalSheet visible={eventScanOpen} title="Scan Event QR" onClose={() => setEventScanOpen(false)}>
        <Text style={styles.detailRow}>Simulate scanning the common event QR at the entrance.</Text>
        <View style={[styles.chipWrap, { marginVertical: 10 }]}>
          {availableEvents.map((ev) => (
            <Pressable
              key={ev.id}
              onPress={() => setSelectedScanEventId(ev.id)}
              style={[styles.scopeChip, selectedScanEventId === ev.id ? styles.scopeChipActive : null]}
            >
              <Text style={[styles.scopeText, selectedScanEventId === ev.id ? styles.scopeTextActive : null]}>
                {ev.name}
              </Text>
            </Pressable>
          ))}
        </View>
        <Button
          title="Scan QR"
          variant="green"
          fullWidth
          onPress={() => void handleEventScan({ eventId: selectedScanEventId })}
        />
      </ModalSheet>

      {/* Gate Check-In Form (Fixed fields + enabled optional features) */}
      <ModalSheet
        visible={Boolean(checkInGate)}
        title={checkInGate ? `Check In • ${checkInGate.name}` : 'Check In'}
        onClose={() => setCheckInGate(null)}
      >
        {checkInGate ? (
          <>
            {checkInGate.organization ? <Text style={styles.detailRow}>{checkInGate.organization.org}</Text> : null}
            <Field label="Name" value={individual?.name ?? ''} onChangeText={() => {}} editable={false} />
            <Field label="Number" value={individual?.mobile ?? ''} onChangeText={() => {}} editable={false} />
            <Field label="Location" value={checkInLocation} onChangeText={setCheckInLocation} placeholder="Your city / area" />
            <SelectField
              label="Reason to Enter"
              value={checkInReason}
              onChange={setCheckInReason}
              options={REASON_TO_ENTER_OPTIONS}
              placeholder="Select a reason"
              allowCustom
              customPlaceholder="Type a custom reason"
            />
            <Field label="Room Number / House Number" value={checkInRoom} onChangeText={setCheckInRoom} placeholder="e.g. A-204" />

            {(checkInGate.fields || []).includes('Vehicle Number') ? (
              <Field
                label="Vehicle Number"
                value={checkInExtras['Vehicle Number'] ?? ''}
                onChangeText={(v) => setCheckInExtras((prev) => ({ ...prev, 'Vehicle Number': v }))}
                placeholder="e.g. MH-02-AB-1234"
                autoCapitalize="characters"
              />
            ) : null}

            {customFields.length ? (
              <Text style={[styles.detailRow, { fontWeight: '700', marginTop: 8 }]}>Custom Fields</Text>
            ) : null}
            {customFields.map((field) => (
                <Field
                  key={field}
                  label={field}
                  value={typeof checkInExtras[field] === 'string' ? checkInExtras[field] : ''}
                  onChangeText={(v) => setCheckInExtras((prev) => ({ ...prev, [field]: v }))}
                  placeholder={`Enter ${field}`}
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

            {checkInNotice ? <NoticeBox text={checkInNotice} /> : null}
            <Button
              title="Submit Entry"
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
            toast(`${checkInCamera} captured`);
          }
        }}
      />

      <SignaturePadModal
        visible={checkInSigOpen}
        onClose={() => setCheckInSigOpen(false)}
        onSave={(sig) => {
          setCheckInExtras((prev) => ({ ...prev, Signature: sig }));
          toast('Signature saved');
        }}
      />

      {/* Exit Confirmation */}
      <ModalSheet visible={Boolean(exitConfirm)} title="Exit Confirmation" onClose={() => setExitConfirm(null)}>
        {exitConfirm ? (
          <>
            <Text style={styles.detailRow}>
              Existing entry found at <Text style={styles.bold}>{exitConfirm.gateName}</Text>.
            </Text>
            <Text style={styles.detailRow}>Entry time: {exitConfirm.entry.entryTime}</Text>
            <Button
              title="Confirm Exit"
              variant="danger"
              fullWidth
              onPress={async () => {
                await confirmIndividualExit(exitConfirm.entry.id);
                setExitConfirm(null);
                toast('Exit time recorded');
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
        title={eventScanResult?.verified ? 'Participant Verified' : 'Entry Not Verified'}
        onClose={() => setEventScanResult(null)}
      >
        {eventScanResult ? (
          <View style={{ gap: 8 }}>
            <Pill label={eventScanResult.verified ? 'Approved' : 'Denied'} tone={eventScanResult.verified ? 'green' : 'rose'} />
            {eventScanResult.participantName ? <Text style={styles.bold}>{eventScanResult.participantName}</Text> : null}
            {eventScanResult.eventName ? <Text style={styles.detailRow}>{eventScanResult.eventName}</Text> : null}
            <Text style={styles.detailRow}>{eventScanResult.message}</Text>
            <Button title="OK" fullWidth onPress={() => setEventScanResult(null)} style={{ marginTop: 10 }} />
          </View>
        ) : null}
      </ModalSheet>

      {/* Event Registration / Passes Modal */}
      <ModalSheet visible={passModalOpen} title={loadedEvent ? `${loadedEvent.name} Registration` : 'Event Passes & Registration'} onClose={() => setPassModalOpen(false)}>
        {!loadedEvent ? (
          <>
            <Field label="Enter Event ID" value={passCode} onChangeText={setPassCode} placeholder="e.g. UBUNTU26" autoCapitalize="characters" />
            <Button
              title="Continue"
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
                  toast(e instanceof Error ? e.message : 'Event ID not found');
                }
              }}
              style={{ marginTop: 8, marginBottom: 14 }}
            />

            {passes.approvedPasses.length > 0 ? (
              <>
                <Text style={styles.cardHeading}>Approved Passes</Text>
                {passes.approvedPasses.map((p) => (
                  <View key={p.id} style={styles.activityCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityTitle}>{p.event.name}</Text>
                      <Text style={styles.activitySub}>{p.event.eventCode} • {p.event.startDate}</Text>
                    </View>
                    <Pill label="Approved" tone="green" />
                  </View>
                ))}
              </>
            ) : null}

            {passes.requests.length > 0 ? (
              <>
                <Text style={[styles.cardHeading, { marginTop: 10 }]}>Your Requests</Text>
                {passes.requests.map((r) => (
                  <View key={r.id} style={styles.activityCard}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.activityTitle}>{r.event.name}</Text>
                      <Text style={styles.activitySub}>{r.event.eventCode}</Text>
                    </View>
                    <Pill label={r.status} tone={r.status === 'PENDING' ? 'amber' : 'rose'} />
                  </View>
                ))}
              </>
            ) : null}
          </>
        ) : (
          <>
            {loadedEvent.fields.map((f) => (
              <Field
                key={f}
                label={f}
                value={regForm[f] ?? ''}
                onChangeText={(v) => setRegForm((prev) => ({ ...prev, [f]: v }))}
                placeholder={`Enter ${f}`}
              />
            ))}
            <Button
              title="Send Request"
              variant="green"
              fullWidth
              onPress={async () => {
                try {
                  await sendEventRequest(loadedEvent.id, regForm);
                  setPassModalOpen(false);
                  toast('Request sent to Admin');
                } catch (e) {
                  toast(e instanceof Error ? e.message : 'Unable to send request');
                }
              }}
              style={{ marginTop: 10 }}
            />
          </>
        )}
      </ModalSheet>

      {/* Edit Profile Modal */}
      <ModalSheet visible={editProfileOpen} title="Edit Profile" onClose={() => setEditProfileOpen(false)}>
        <Field label="Name" value={editName} onChangeText={setEditName} />
        <Field label="Mobile Number" value={editMobile} onChangeText={setEditMobile} keyboardType="phone-pad" />
        <Field label="Location" value={editLocation} onChangeText={setEditLocation} />
        <SelectField
          label="Default Reason to Enter"
          value={editReasonToEnter}
          onChange={setEditReasonToEnter}
          options={REASON_TO_ENTER_OPTIONS}
          placeholder="Select a reason"
          allowCustom
          customPlaceholder="Type a custom reason"
        />
        <Field
          label="Room Number / House Number"
          value={editRoomNumber}
          onChangeText={setEditRoomNumber}
          placeholder="e.g. A-204"
        />
        <NoticeBox text="Changing mobile requires OTP verification in production." />
        <Button
          title="Save Changes"
          fullWidth
          onPress={async () => {
            await updateIndividualProfile(editName, editMobile, editLocation, editReasonToEnter, editRoomNumber);
            setEditProfileOpen(false);
            toast('Profile updated');
          }}
        />
      </ModalSheet>

      {/* Delete Account Confirmation Modal */}
      <ModalSheet visible={deleteAcctOpen} title="Delete Account" onClose={() => setDeleteAcctOpen(false)}>
        <Text style={styles.detailRow}>
          Are you sure you want to permanently delete your account ({individual?.name || individual?.mobile})? This cannot be undone.
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="Cancel" variant="secondary" onPress={() => setDeleteAcctOpen(false)} style={{ flex: 1 }} />
          <Button
            title="Delete Account"
            variant="danger"
            loading={deleteAcctBusy}
            onPress={async () => {
              setDeleteAcctBusy(true);
              try {
                await deleteAccount();
                setDeleteAcctOpen(false);
                toast('Account deleted');
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Unable to delete account');
              } finally {
                setDeleteAcctBusy(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      {/* Info / Support Modal */}
      <ModalSheet visible={Boolean(infoModal)} title={infoModal ?? ''} onClose={() => setInfoModal(null)}>
        {infoModal === 'Report an Issue' || infoModal === 'Chat with Support' ? (
          <>
            <Field label="How can we help?" value={issueMsg} onChangeText={setIssueMsg} placeholder="Describe your issue..." multiline />
            <Button
              title="Submit"
              fullWidth
              onPress={async () => {
                if (issueMsg.trim().length < 5) {
                  toast('Enter a short message');
                  return;
                }
                await submitSupportIssue(infoModal, issueMsg.trim(), individual?.mobile ?? '');
                setIssueMsg(TEST_PREFILL_ENABLED ? 'Testing the individual support form from the demo app.' : '');
                setInfoModal(null);
                toast('Submitted to IDYEE support');
              }}
              style={{ marginTop: 10 }}
            />
          </>
        ) : (
          <>
            <Text style={styles.detailRow}>{infoModal} information will appear here before Play Store release.</Text>
            <Button title="Close" fullWidth onPress={() => setInfoModal(null)} style={{ marginTop: 12 }} />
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
  bellBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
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
    marginBottom: 8,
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
  modalTabRow: {
    flexDirection: 'row',
    backgroundColor: '#ebf3fc',
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
    gap: 4,
  },
  modalTabBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: 'center',
  },
  modalTabBtnActive: {
    backgroundColor: colors.purple,
  },
  modalTabText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.muted,
  },
  modalTabTextActive: {
    color: colors.white,
  },
  qrPanel: {
    alignItems: 'center',
  },
  qrMetaText: {
    marginTop: 10,
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.muted,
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
    overflow: 'hidden',
  },
  scanLine: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    height: 2,
    borderRadius: 2,
    backgroundColor: '#c4b5fd',
    shadowColor: '#c4b5fd',
    shadowOpacity: 0.8,
    shadowRadius: 6,
    elevation: 3,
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
});
