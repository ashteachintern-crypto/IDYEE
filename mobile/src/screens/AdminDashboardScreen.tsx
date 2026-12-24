import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { colors, FIXED_TABLE_COLUMNS, OPTIONAL_GATE_FIELDS, REASON_TO_ENTER_OPTIONS, todayIso } from '../theme';
import type { EntryRecord, Gate } from '../types';
import { Icon } from '../components/Icon';
import {
  CameraCaptureModal,
  CaptureActionField,
  EntryMediaBadges,
  SignaturePadModal,
  verifyBiometricIdentity,
} from '../components/CaptureModals';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ModalSheet,
  Pill,
  QrCodeGraphic,
  SelectField,
  SectionHeader,
  StatCard,
  ToggleSwitch,
} from '../components/UI';
import { AdminLayout } from './AdminLayout';
import { EntriesTable } from '../components/EntriesTable';
import { downloadQrPosterPng, QrLabeledFrame, useQrDownloadRef } from '../components/QrDownload';

export function GateTableModal({
  visible,
  gate,
  onClose,
}: {
  visible: boolean;
  gate: Gate | null;
  onClose: () => void;
}) {
  const { updateGateTable, toast } = useApp();
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [customFields, setCustomFields] = useState<string[]>([]);
  const [newCustom, setNewCustom] = useState('');
  const [exitEnabled, setExitEnabled] = useState(false);

  useEffect(() => {
    if (gate) {
      const allowed = new Set<string>(OPTIONAL_GATE_FIELDS);
      const savedCustom = Array.from(new Set((gate.customFields || []).map((c) => c.trim()).filter(Boolean)));
      const customSet = new Set<string>(savedCustom);
      setCustomFields(savedCustom);
      setSelectedFields((gate.fields || []).filter((f) => allowed.has(f) || customSet.has(f)));
      setNewCustom('');
      setExitEnabled(Boolean(gate.exitEnabled));
    }
  }, [gate, visible]);

  if (!gate) return null;

  const toggleField = (name: string) => {
    setSelectedFields((prev) => (prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]));
  };

  const addCustomField = () => {
    const clean = newCustom.trim();
    if (!clean) {
      toast('Enter a custom field name');
      return;
    }
    const lower = clean.toLowerCase();
    const reserved = [
      ...FIXED_TABLE_COLUMNS,
      ...OPTIONAL_GATE_FIELDS,
      'Exit',
      ...customFields,
    ].map((x) => x.toLowerCase());
    if (reserved.includes(lower)) {
      toast(`"${clean}" already exists`);
      return;
    }
    setCustomFields((prev) => [...prev, clean]);
    setSelectedFields((prev) => [...prev, clean]);
    setNewCustom('');
  };

  const removeCustomField = (name: string) => {
    setCustomFields((prev) => prev.filter((f) => f !== name));
    setSelectedFields((prev) => prev.filter((f) => f !== name));
  };

  const handleSave = async () => {
    try {
      const cleanSelected = selectedFields.filter(
        (f) => OPTIONAL_GATE_FIELDS.includes(f as (typeof OPTIONAL_GATE_FIELDS)[number]) || customFields.includes(f),
      );
      await updateGateTable(gate.id, cleanSelected, customFields, exitEnabled);
      toast('Gate table settings saved');
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to save table settings');
    }
  };

  const DESCRIPTIONS: Record<string, string> = {
    Biometric: 'Fingerprint',
    'Face Photo': 'Camera capture (front camera)',
    Signature: 'Digital touch / mouse signature pad',
    'Vehicle Number': 'Enter vehicle license plate',
    'Vehicle Photo': 'Camera capture (rear camera)',
  };

  return (
    <ModalSheet visible={visible} title={`Add Table • ${gate.name}`} onClose={onClose}>
      <Text style={styles.fieldCaption}>Fixed Table Columns (Always Included)</Text>
      <View style={styles.chipWrap}>
        {FIXED_TABLE_COLUMNS.map((col) => (
          <View key={col} style={styles.fixedChip}>
            <Icon name="check" size={12} color={colors.emeraldInk} />
            <Text style={styles.fixedChipText}>{col}</Text>
          </View>
        ))}
      </View>

      <Text style={[styles.fieldCaption, { marginTop: 10 }]}>Add Custom Field</Text>
      <View style={styles.inlineInputRow}>
        <TextInput
          value={newCustom}
          onChangeText={setNewCustom}
          placeholder="e.g. Company Name, Floor No., Blood Group"
          placeholderTextColor={colors.subtle}
          returnKeyType="done"
          onSubmitEditing={addCustomField}
          style={styles.inlineInput}
        />
        <Button title="Add" small onPress={addCustomField} />
      </View>

      <Text style={[styles.fieldCaption, { marginTop: 6 }]}>Optional Gate Features</Text>

      {OPTIONAL_GATE_FIELDS.map((field) => (
        <View key={field} style={styles.toggleRow}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.toggleLabel}>{field}</Text>
            <Text style={styles.toggleSub}>{DESCRIPTIONS[field]}</Text>
          </View>
          <ToggleSwitch value={selectedFields.includes(field)} onToggle={() => toggleField(field)} />
        </View>
      ))}

      {customFields.length ? (
        <>
          <Text style={[styles.fieldCaption, { marginTop: 12 }]}>Custom Fields</Text>
          {customFields.map((field) => (
            <View key={field} style={styles.toggleRow}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.toggleLabel}>{field}</Text>
                <Text style={styles.toggleSub}>Custom input (appears in Manual Entry & table)</Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Pressable onPress={() => removeCustomField(field)} style={styles.removeCustomBtn}>
                  <Icon name="trash" size={14} color={colors.dangerText} />
                </Pressable>
                <ToggleSwitch value={selectedFields.includes(field)} onToggle={() => toggleField(field)} />
              </View>
            </View>
          ))}
        </>
      ) : null}

      <View style={styles.toggleRow}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          <Text style={styles.toggleLabel}>Exit</Text>
          <Text style={styles.toggleSub}>Show Exit button on Individual screen when leaving</Text>
        </View>
        <ToggleSwitch value={exitEnabled} onToggle={() => setExitEnabled((v) => !v)} />
      </View>

      <View style={styles.modalBtnRow}>
        <Button title="Cancel" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
        <Button title="OK" onPress={handleSave} style={{ flex: 1 }} />
      </View>
    </ModalSheet>
  );
}

export function ManualEntryModal({
  visible,
  gate,
  onClose,
}: {
  visible: boolean;
  gate: Gate | null;
  onClose: () => void;
}) {
  const { recordManualEntry, toast } = useApp();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [location, setLocation] = useState('');
  const [reason, setReason] = useState('');
  const [roomNo, setRoomNo] = useState('');
  const [extras, setExtras] = useState<Record<string, string>>({});
  const [cameraTarget, setCameraTarget] = useState<'Face Photo' | 'Vehicle Photo' | null>(null);
  const [sigOpen, setSigOpen] = useState(false);

  useEffect(() => {
    if (visible) {
      setName('');
      setMobile('');
      setLocation('');
      setReason('');
      setRoomNo('');
      setExtras({});
      setCameraTarget(null);
      setSigOpen(false);
    }
  }, [visible]);

  if (!gate) return null;

  const has = (f: string) => (gate.fields || []).includes(f);
  const enabledCustomFields = (gate.customFields || []).filter((f) => has(f));

  const handleBiometric = async () => {
    const res = await verifyBiometricIdentity();
    if (res.verified) {
      setExtras((prev) => ({ ...prev, Biometric: res.label }));
      toast('Biometric verified');
    } else {
      toast('Biometric verification cancelled');
    }
  };

  const handleSave = async () => {
    if (!name.trim() || mobile.trim().length < 6) {
      toast('Name and number are required');
      return;
    }
    const details: Record<string, string> = {
      Location: location.trim(),
      'Reason to Enter': reason.trim(),
      'Room Number / House Number': roomNo.trim(),
      ...extras,
    };
    try {
      await recordManualEntry(gate.id, name.trim(), mobile.trim(), details);
      toast('Entry recorded successfully');
      onClose();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to save entry');
    }
  };

  return (
    <>
      <ModalSheet visible={visible} title={`Manual Entry • ${gate.name}`} onClose={onClose}>
        <Field label="Name *" value={name} onChangeText={setName} placeholder="Visitor name" />
        <Field label="Number *" value={mobile} onChangeText={setMobile} placeholder="Mobile number" keyboardType="phone-pad" />
        <Field label="Location" value={location} onChangeText={setLocation} placeholder="e.g. Goregaon East" />
        <SelectField
          label="Reason to Enter"
          value={reason}
          onChange={setReason}
          options={REASON_TO_ENTER_OPTIONS}
          placeholder="Select a reason"
        />
        <Field label="Room Number / House Number" value={roomNo} onChangeText={setRoomNo} placeholder="e.g. A-204" />

        {has('Vehicle Number') ? (
          <Field
            label="Vehicle Number"
            value={extras['Vehicle Number'] ?? ''}
            onChangeText={(v) => setExtras((prev) => ({ ...prev, 'Vehicle Number': v }))}
            placeholder="e.g. MH-02-AB-1234"
            autoCapitalize="characters"
          />
        ) : null}

        {enabledCustomFields.map((field) => (
          <Field
            key={field}
            label={field}
            value={extras[field] ?? ''}
            onChangeText={(v) => setExtras((prev) => ({ ...prev, [field]: v }))}
            placeholder={`Enter ${field}`}
          />
        ))}

        {has('Biometric') ? (
          <CaptureActionField
            label="Biometric"
            value={extras.Biometric ?? ''}
            icon="shield"
            onPress={() => void handleBiometric()}
          />
        ) : null}

        {has('Face Photo') ? (
          <CaptureActionField
            label="Face Photo"
            value={extras['Face Photo'] ?? ''}
            icon="camera"
            onPress={() => setCameraTarget('Face Photo')}
          />
        ) : null}

        {has('Vehicle Photo') ? (
          <CaptureActionField
            label="Vehicle Photo"
            value={extras['Vehicle Photo'] ?? ''}
            icon="camera"
            onPress={() => setCameraTarget('Vehicle Photo')}
          />
        ) : null}

        {has('Signature') ? (
          <CaptureActionField
            label="Signature"
            value={extras.Signature ?? ''}
            icon="edit"
            isSignature
            onPress={() => setSigOpen(true)}
          />
        ) : null}

        <Button title="Submit Entry" fullWidth onPress={handleSave} style={{ marginTop: 12 }} />
      </ModalSheet>

      <CameraCaptureModal
        visible={Boolean(cameraTarget)}
        title={cameraTarget === 'Face Photo' ? 'Capture Face Photo' : 'Capture Vehicle Photo'}
        facing={cameraTarget === 'Face Photo' ? 'front' : 'back'}
        onClose={() => setCameraTarget(null)}
        onCapture={(uri) => {
          if (cameraTarget) {
            setExtras((prev) => ({ ...prev, [cameraTarget]: uri }));
            toast(`${cameraTarget} captured`);
          }
        }}
      />

      <SignaturePadModal
        visible={sigOpen}
        onClose={() => setSigOpen(false)}
        onSave={(sig) => {
          setExtras((prev) => ({ ...prev, Signature: sig }));
          toast('Signature saved');
        }}
      />
    </>
  );
}

export function FilterEntriesModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { gates, filter, setFilter, refreshEntries, go } = useApp();
  const [gateId, setGateId] = useState(filter.gateId);
  const [name, setName] = useState(filter.name ?? '');
  const [mobile, setMobile] = useState(filter.mobile ?? '');
  const [location, setLocation] = useState(filter.location ?? '');
  const [room, setRoom] = useState(filter.room ?? '');

  useEffect(() => {
    setGateId(filter.gateId);
    setName(filter.name ?? '');
    setMobile(filter.mobile ?? '');
    setLocation(filter.location ?? '');
    setRoom(filter.room ?? '');
  }, [filter, visible]);

  const apply = async () => {
    const next = { gateId, search: '', name, mobile, location, room };
    setFilter(next);
    await refreshEntries(next);
    onClose();
    go('entries');
  };

  return (
    <ModalSheet visible={visible} title="Filter Gate Entries" onClose={onClose}>
      <Text style={styles.fieldCaption}>Select Gate</Text>
      <View style={styles.chipWrap}>
        <Pressable
          onPress={() => setGateId('ALL')}
          style={[styles.filterChip, gateId === 'ALL' ? styles.filterChipActive : null]}
        >
          <Text style={[styles.filterChipText, gateId === 'ALL' ? styles.filterChipTextActive : null]}>All Gates</Text>
        </Pressable>
        {gates.map((g) => (
          <Pressable
            key={g.id}
            onPress={() => setGateId(g.id)}
            style={[styles.filterChip, gateId === g.id ? styles.filterChipActive : null]}
          >
            <Text style={[styles.filterChipText, gateId === g.id ? styles.filterChipTextActive : null]}>{g.name}</Text>
          </Pressable>
        ))}
      </View>
      <Field label="Name" value={name} onChangeText={setName} placeholder="Enter visitor name" />
      <Field
        label="Mobile"
        value={mobile}
        onChangeText={setMobile}
        placeholder="Enter mobile number"
        keyboardType="phone-pad"
      />
      <Field label="Location" value={location} onChangeText={setLocation} placeholder="Enter location" />
      <Field
        label="Room Number / House Number"
        value={room}
        onChangeText={setRoom}
        placeholder="e.g. A-204"
      />
      <View style={styles.modalBtnRow}>
        <Button
          title="Clear"
          variant="secondary"
          onPress={() => {
            setGateId('ALL');
            setName('');
            setMobile('');
            setLocation('');
            setRoom('');
          }}
          style={{ flex: 1 }}
        />
        <Button title="Apply" onPress={apply} style={{ flex: 1 }} />
      </View>
    </ModalSheet>
  );
}

export function AdminDashboardScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 960;
  const {
    admin,
    stats,
    gates,
    events,
    entries,
    selectedGateId,
    setSelectedGateId,
    qrType,
    toggleQrType,
    getGateQrPayload,
    refreshDashboard,
    createGate,
    deleteGate,
    createEvent,
    deleteEvent,
    loadEventDetail,
    recordEntryExit,
    scanUserQr,
    go,
    toast,
  } = useApp();

  const [gateSearch, setGateSearch] = useState('');
  const [addGateOpen, setAddGateOpen] = useState(false);
  const [newGateName, setNewGateName] = useState('');
  const [tableOpen, setTableOpen] = useState(false);
  const [manualOpen, setManualOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [createEventOpen, setCreateEventOpen] = useState(false);
  const [evName, setEvName] = useState('');
  const [evStartDate, setEvStartDate] = useState(todayIso());
  const [evEndDate, setEvEndDate] = useState(todayIso());
  const [evStartTime, setEvStartTime] = useState('09:00');
  const [evEndTime, setEvEndTime] = useState('18:00');
  const [viewEntry, setViewEntry] = useState<EntryRecord | null>(null);
  const [confirmDeleteGate, setConfirmDeleteGate] = useState<Gate | null>(null);
  const [confirmDeleteEvent, setConfirmDeleteEvent] = useState<{ id: string; name: string } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [userScanOpen, setUserScanOpen] = useState(false);
  const [userScanError, setUserScanError] = useState('');
  const userScanLock = useRef(false);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const qrRef = useQrDownloadRef();

  useEffect(() => {
    void refreshDashboard().catch((e) => toast(e instanceof Error ? e.message : 'Unable to refresh dashboard'));
  }, [refreshDashboard, toast]);

  const activeGate = gates.find((g) => g.id === selectedGateId) ?? gates[0] ?? null;
  const filteredGates = gates.filter((g) => g.name.toLowerCase().includes(gateSearch.trim().toLowerCase()));
  const gateEntries = activeGate ? entries.filter((e) => e.gateId === activeGate.id) : entries;
  const qrPayload = activeGate ? getGateQrPayload(activeGate, qrType) : 'idyee://no-gate';

  const extractUserQrId = (raw: string) => {
    const match = raw.trim().match(/(?:idyee:\/\/user\/|\/scan\/user\/)([^/?#]+)/i);
    if (!match) return null;
    try {
      return decodeURIComponent(match[1]);
    } catch {
      return match[1];
    }
  };

  const openUserScanner = async () => {
    if (!activeGate) {
      toast('Create or select a gate first');
      return;
    }
    userScanLock.current = false;
    setUserScanError('');
    setUserScanOpen(true);
    try {
      const permission = cameraPermission?.granted ? cameraPermission : await requestCameraPermission();
      if (!permission.granted) setUserScanError('Allow camera access to scan an IDYEE user QR code.');
    } catch {
      setUserScanError('Camera is not available on this device or browser.');
    }
  };

  const handleUserQrScan = async (raw: string) => {
    if (userScanLock.current) return;
    const userQrId = extractUserQrId(raw);
    if (!userQrId) {
      userScanLock.current = true;
      toast('Scan an IDYEE user QR code');
      setTimeout(() => {
        userScanLock.current = false;
      }, 1200);
      return;
    }
    if (!activeGate) return;

    userScanLock.current = true;
    try {
      const entry = await scanUserQr(activeGate.id, userQrId);
      setUserScanOpen(false);
      toast(`Entry recorded for ${entry.name} at ${activeGate.name}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to send user data to admin');
      setTimeout(() => {
        userScanLock.current = false;
      }, 1200);
    }
  };

  const handleAddGate = async () => {
    if (!newGateName.trim()) {
      toast('Enter a gate name');
      return;
    }
    try {
      const g = await createGate(newGateName.trim());
      setNewGateName('');
      setAddGateOpen(false);
      toast(`${g.name} created successfully`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to create gate');
    }
  };

  const handleCreateEvent = async () => {
    if (!evName.trim() || !evStartDate || !evEndDate || !evStartTime || !evEndTime) {
      toast('Complete all event details');
      return;
    }
    if (evEndDate < evStartDate) {
      toast('End date cannot be before start date');
      return;
    }
    try {
      const ev = await createEvent({
        name: evName.trim(),
        startDate: evStartDate.trim(),
        endDate: evEndDate.trim(),
        startTime: evStartTime.trim(),
        endTime: evEndTime.trim(),
      });
      setEvName('');
      setCreateEventOpen(false);
      toast(`Event created (${ev.eventCode})`);
      go('eventManage');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to create event');
    }
  };

  const shareQr = async () => {
    if (!activeGate) return;
    try {
      await Share.share({
        title: `IDYEE ${activeGate.name} QR`,
        message: `IDYEE Gate QR (${activeGate.name} — ${qrType === 'app' ? 'FOR IDYEE APP' : 'FOR BROWSER'}): ${qrPayload}`,
      });
    } catch {
      toast('Unable to open share dialog');
    }
  };

  const downloadQr = async () => {
    if (!activeGate) return;
    try {
      await downloadQrPosterPng({
        containerRef: qrRef,
        value: qrPayload,
        title: activeGate.name,
        subtitle: admin?.org || 'Gate Entry QR',
        qrType,
      });
      toast(`Downloaded ${activeGate.name} (${qrType === 'app' ? 'APP' : 'BROWSER'} QR)`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to download QR');
    }
  };

  const todayFormatted = new Date().toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <AdminLayout
      title="Dashboard"
      subtitle="Your access overview at a glance"
    >
      {/* Organization Overview Gradient Banner */}
      <LinearGradient
        colors={[colors.purpleDark, colors.purple, colors.purpleLight]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.banner}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.bannerEyebrow}>ORGANIZATION OVERVIEW</Text>
          <Text style={styles.bannerTitle}>Good day, {admin?.contact || 'Admin'} 👋</Text>
          <Text style={styles.bannerSub}>Here's what's happening across your gates today.</Text>
          <View style={styles.bannerDateRow}>
            <Icon name="calendar" size={14} color="#e4dfff" />
            <Text style={styles.bannerDate}>{todayFormatted}</Text>
          </View>
        </View>
        <View style={styles.bannerArt}>
          <Icon name="building" size={44} color="rgba(255,255,255,0.75)" />
        </View>
      </LinearGradient>

      {/* 4 Stat Cards */}
      <View style={styles.statsGrid}>
        <StatCard
          icon="users"
          tone="purple"
          label="Total Entries"
          value={stats.totalEntries}
          hint="All recorded visits"
          style={isWide ? styles.statItem4 : styles.statItem2}
        />
        <StatCard
          icon="activity"
          tone="teal"
          label="Today's Entries"
          value={stats.todayEntries}
          hint="Entries recorded today"
          style={isWide ? styles.statItem4 : styles.statItem2}
        />
        <StatCard
          icon="door"
          tone="amber"
          label="Active Visits"
          value={stats.activeVisits}
          hint="Currently inside"
          style={isWide ? styles.statItem4 : styles.statItem2}
        />
        <StatCard
          icon="calendar"
          tone="rose"
          label="Events"
          value={stats.eventsCount}
          hint="Managed events"
          style={isWide ? styles.statItem4 : styles.statItem2}
        />
      </View>

      {/* QR Code + Gates & Events */}
      <View style={[styles.twoCol, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : null]}>
        <Card style={isWide ? { flex: 1.05 } : null}>
          <SectionHeader
            eyebrow="GATE ACCESS"
            title="Gate QR code"
            right={<Pill label="● Active" tone="green" />}
          />
          <View style={[styles.qrWrap, !isWide && styles.qrWrapMobile]}>
            <QrLabeledFrame
              containerRef={qrRef}
              value={qrPayload}
              size={164}
              qrType={qrType}
              label={activeGate?.name || 'No Gate'}
            />
            <View style={{ flex: 1, minWidth: 180 }}>
              <Text style={styles.qrTitle}>{activeGate?.name || 'No Gate Selected'}</Text>
              <Text style={styles.qrModeLabel}>
                {qrType === 'app' ? 'IDYEE App QR (Deep Link)' : 'Browser Registration QR (Web URL)'}
              </Text>
              <Text style={styles.qrSub}>
                {qrType === 'app'
                  ? 'Labelled "FOR IDYEE APP" on the downloaded QR image.'
                  : 'Labelled "FOR BROWSER" on the downloaded QR image.'}
              </Text>
              <View style={styles.actionRow}>
                <Button title="Download QR" icon="download" small onPress={() => void downloadQr()} />
                <Button title="Share QR" icon="share" variant="secondary" small onPress={shareQr} />
                <Button title="Switch QR" icon="refresh" variant="ghost" small onPress={toggleQrType} />
              </View>
            </View>
          </View>
        </Card>

        <Card style={isWide ? { flex: 0.95 } : null}>
          <SectionHeader
            eyebrow="YOUR LOCATIONS"
            title="Manage gates"
            right={<Button title="Add gate" icon="plus" small onPress={() => setAddGateOpen(true)} />}
          />
          <View style={styles.searchBox}>
            <Icon name="search" size={16} color={colors.subtle} />
            <TextInput
              value={gateSearch}
              onChangeText={setGateSearch}
              placeholder="Search gates..."
              placeholderTextColor={colors.subtle}
              style={styles.searchInput}
            />
          </View>
          {filteredGates.length ? (
            filteredGates.map((g) => {
              const selected = activeGate?.id === g.id;
              return (
                <Pressable
                  key={g.id}
                  onPress={() => setSelectedGateId(g.id)}
                  style={[styles.listRow, selected ? styles.listRowSelected : null]}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.rowTitle}>{g.name}</Text>
                    <Text style={styles.rowSub}>
                      {g.exitEnabled ? 'Entry + Exit enabled' : 'Entry only'} • {g.fields.length}{' '}
                      {g.fields.length === 1 ? 'field' : 'fields'}
                    </Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Button
                      title={selected ? 'Active' : 'Open'}
                      variant={selected ? 'primary' : 'secondary'}
                      small
                      onPress={() => setSelectedGateId(g.id)}
                    />
                    <Pressable
                      onPress={() => setConfirmDeleteGate(g)}
                      style={styles.removeCustomBtn}
                      accessibilityLabel={`Delete ${g.name}`}
                    >
                      <Icon name="trash" size={14} color={colors.dangerText} />
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          ) : (
            <EmptyState text="No matching gates" />
          )}

          <View style={styles.divider} />

          <SectionHeader
            eyebrow="EVENTS"
            title="Manage events"
            right={<Button title="Create event" icon="plus" variant="secondary" small onPress={() => setCreateEventOpen(true)} />}
          />
          {events.length ? (
            events.map((ev) => (
              <View key={ev.id} style={styles.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.rowTitle}>{ev.name}</Text>
                  <Text style={styles.rowSub}>
                    {ev.startDate} – {ev.endDate} • ID: {ev.eventCode}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Button
                    title="Manage"
                    variant="secondary"
                    small
                    onPress={async () => {
                      await loadEventDetail(ev.id);
                      go('eventManage');
                    }}
                  />
                  <Pressable
                    onPress={() => setConfirmDeleteEvent({ id: ev.id, name: ev.name })}
                    style={styles.removeCustomBtn}
                    accessibilityLabel={`Delete ${ev.name}`}
                  >
                    <Icon name="trash" size={14} color={colors.dangerText} />
                  </Pressable>
                </View>
              </View>
            ))
          ) : (
            <EmptyState text="No events created yet" />
          )}
        </Card>
      </View>

      {/* Recent Entries (Includes restored Add Table button from Prototype #1!) */}
      <Card style={{ marginTop: 16 }}>
        <SectionHeader
          eyebrow="LIVE ACTIVITY"
          title={`Recent entries${activeGate ? ` • ${activeGate.name}` : ''}`}
        />
        <View style={styles.entryToolbar}>
          <View style={styles.actionRow}>
            <Button title="Filter" icon="filter" variant="secondary" small onPress={() => setFilterOpen(true)} />
            <Button title="Add Table" icon="table" variant="secondary" small onPress={() => setTableOpen(true)} />
            <Button title="Manual entry" icon="plus" small onPress={() => setManualOpen(true)} />
            <Button title="Scan user QR" icon="camera" variant="green" small onPress={() => void openUserScanner()} />
          </View>
        </View>

        <EntriesTable
          entries={gateEntries.slice(0, 10)}
          extraColumns={activeGate?.fields ?? []}
          showExit={Boolean(activeGate?.exitEnabled)}
          onView={setViewEntry}
          emptyText="No entries for this gate yet."
        />

        <View style={styles.tableFooter}>
          <Text style={styles.rowSub}>Showing latest records for selected gate</Text>
          <Button title="View all reports" icon="arrow" variant="ghost" small onPress={() => go('report')} />
        </View>
      </Card>

      {/* Modals */}
      <ModalSheet visible={addGateOpen} title="Add Gate" onClose={() => setAddGateOpen(false)}>
        <Field label="Gate Name" value={newGateName} onChangeText={setNewGateName} placeholder="e.g. Gate 3 — Main Lobby" />
        <Button title="Create Gate" fullWidth onPress={handleAddGate} style={{ marginTop: 10 }} />
      </ModalSheet>

      <ModalSheet visible={createEventOpen} title="Create Event" onClose={() => setCreateEventOpen(false)}>
        <Field label="Event Name" value={evName} onChangeText={setEvName} placeholder="e.g. Ubuntu Fest" />
        <View style={styles.twoInputRow}>
          <Field label="Start Date" value={evStartDate} onChangeText={setEvStartDate} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
          <Field label="End Date" value={evEndDate} onChangeText={setEvEndDate} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
        </View>
        <View style={styles.twoInputRow}>
          <Field label="Start Time" value={evStartTime} onChangeText={setEvStartTime} placeholder="09:00" style={{ flex: 1 }} />
          <Field label="End Time" value={evEndTime} onChangeText={setEvEndTime} placeholder="18:00" style={{ flex: 1 }} />
        </View>
        <Button title="Create Event" fullWidth onPress={handleCreateEvent} style={{ marginTop: 10 }} />
      </ModalSheet>

      <GateTableModal visible={tableOpen} gate={activeGate} onClose={() => setTableOpen(false)} />
      <ManualEntryModal visible={manualOpen} gate={activeGate} onClose={() => setManualOpen(false)} />
      <FilterEntriesModal visible={filterOpen} onClose={() => setFilterOpen(false)} />

      <ModalSheet
        visible={userScanOpen}
        title={`Scan user QR${activeGate ? ` · ${activeGate.name}` : ''}`}
        onClose={() => {
          userScanLock.current = false;
          setUserScanOpen(false);
        }}
      >
        <Text style={styles.detailLine}>
          Scan the user's IDYEE pass to send their registered name, mobile number, and location to this gate's entry log.
        </Text>
        {userScanError ? <Text style={styles.scanError}>{userScanError}</Text> : null}
        {userScanOpen && cameraPermission?.granted ? (
          <View style={styles.userQrCamera}>
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
              onBarcodeScanned={({ data }) => void handleUserQrScan(data)}
            />
          </View>
        ) : (
          <Button title="Enable camera" icon="camera" fullWidth onPress={() => void openUserScanner()} style={{ marginTop: 12 }} />
        )}
      </ModalSheet>

      <ModalSheet visible={Boolean(confirmDeleteGate)} title="Delete Gate" onClose={() => setConfirmDeleteGate(null)}>
        <Text style={styles.detailLine}>
          Are you sure you want to delete <Text style={{ fontWeight: '700', color: colors.navy }}>{confirmDeleteGate?.name}</Text>? All entries and sub-admin logins linked to this gate will also be removed.
        </Text>
        <View style={styles.modalBtnRow}>
          <Button title="Cancel" variant="secondary" onPress={() => setConfirmDeleteGate(null)} style={{ flex: 1 }} />
          <Button
            title="Delete Gate"
            variant="danger"
            loading={deleting}
            onPress={async () => {
              if (!confirmDeleteGate) return;
              setDeleting(true);
              try {
                await deleteGate(confirmDeleteGate.id);
                toast(`${confirmDeleteGate.name} deleted`);
                setConfirmDeleteGate(null);
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Unable to delete gate');
              } finally {
                setDeleting(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      <ModalSheet visible={Boolean(confirmDeleteEvent)} title="Delete Event" onClose={() => setConfirmDeleteEvent(null)}>
        <Text style={styles.detailLine}>
          Are you sure you want to delete <Text style={{ fontWeight: '700', color: colors.navy }}>{confirmDeleteEvent?.name}</Text>? All requests, participants, and scan logs for this event will be permanently removed.
        </Text>
        <View style={styles.modalBtnRow}>
          <Button title="Cancel" variant="secondary" onPress={() => setConfirmDeleteEvent(null)} style={{ flex: 1 }} />
          <Button
            title="Delete Event"
            variant="danger"
            loading={deleting}
            onPress={async () => {
              if (!confirmDeleteEvent) return;
              setDeleting(true);
              try {
                await deleteEvent(confirmDeleteEvent.id);
                toast(`${confirmDeleteEvent.name} deleted`);
                setConfirmDeleteEvent(null);
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Unable to delete event');
              } finally {
                setDeleting(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      <ModalSheet visible={Boolean(viewEntry)} title="Entry Details" onClose={() => setViewEntry(null)}>
        {viewEntry ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.detailName}>{viewEntry.name}</Text>
            <Text style={styles.detailLine}>Number: {viewEntry.mobile}</Text>
            <Text style={styles.detailLine}>Location: {viewEntry.details?.Location || '—'}</Text>
            <Text style={styles.detailLine}>Reason to Enter: {viewEntry.details?.['Reason to Enter'] || '—'}</Text>
            <Text style={styles.detailLine}>
              Room Number / House Number: {viewEntry.details?.['Room Number / House Number'] || '—'}
            </Text>
            <Text style={styles.detailLine}>Gate: {viewEntry.gateName}</Text>
            <Text style={styles.detailLine}>Date: {viewEntry.entryDate}</Text>
            <Text style={styles.detailLine}>Time: {viewEntry.entryTime}</Text>
            <Text style={styles.detailLine}>Exit: {viewEntry.exitTime || 'Still inside'}</Text>
            {viewEntry.details?.['Vehicle Number'] ? (
              <Text style={styles.detailLine}>Vehicle Number: {viewEntry.details['Vehicle Number']}</Text>
            ) : null}
            {Object.entries(viewEntry.details || {})
              .filter(
                ([k, v]) =>
                  v &&
                  !['Location', 'Reason to Enter', 'Room Number / House Number', 'Vehicle Number', 'Biometric', 'Face Photo', 'Vehicle Photo', 'Signature'].includes(k),
              )
              .map(([k, v]) => (
                <Text key={k} style={styles.detailLine}>
                  {k}: {v}
                </Text>
              ))}
            <EntryMediaBadges details={viewEntry.details} />
            <View style={styles.modalBtnRow}>
              {!viewEntry.exitTime ? (
                <Button
                  title="Mark Exit"
                  variant="green"
                  onPress={async () => {
                    await recordEntryExit(viewEntry.id);
                    toast('Exit time recorded');
                    setViewEntry(null);
                  }}
                  style={{ flex: 1 }}
                />
              ) : null}
              <Button title="Close" variant="secondary" onPress={() => setViewEntry(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}
      </ModalSheet>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 22,
    padding: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bannerEyebrow: {
    color: '#d7d0ff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  bannerTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 6,
  },
  bannerSub: {
    color: '#e2ddff',
    fontSize: 12.5,
    marginTop: 3,
  },
  bannerDateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
  },
  bannerDate: {
    color: '#e8e4ff',
    fontSize: 11.5,
    fontWeight: '600',
  },
  bannerArt: {
    width: 78,
    height: 78,
    borderRadius: 99,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  statItem4: {
    width: '23.8%',
    minWidth: 180,
    flexGrow: 1,
  },
  statItem2: {
    width: '47%',
    flexGrow: 1,
  },
  twoCol: {
    gap: 16,
  },
  qrWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 18,
  },
  qrWrapMobile: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'center',
  },
  qrTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy,
  },
  qrModeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.purple,
    marginTop: 3,
  },
  qrSub: {
    fontSize: 12,
    color: colors.muted,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#faf9ff',
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 13.5,
    color: colors.ink,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderWidth: 1,
    borderColor: '#eeecf5',
    borderRadius: 14,
    padding: 12,
    marginVertical: 4,
    backgroundColor: colors.surface,
  },
  listRowSelected: {
    borderColor: '#b9acff',
    backgroundColor: colors.lavenderSoft,
  },
  rowTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.navy,
  },
  rowSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 16,
  },
  entryToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 12,
  },
  liveToggleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveLabel: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.muted,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  visitorAvatar: {
    width: 34,
    height: 34,
    borderRadius: 99,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  visitorAvatarText: {
    color: colors.purpleMid,
    fontWeight: '800',
    fontSize: 13,
  },
  entryRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  tableFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  modalHint: {
    fontSize: 12.5,
    color: colors.muted,
    marginBottom: 10,
  },
  inlineInputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  inlineInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.ink,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  toggleLabel: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.ink,
  },
  toggleSub: {
    fontSize: 11.5,
    color: colors.muted,
    marginTop: 1,
  },
  fixedChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: colors.emeraldSoft,
    borderRadius: 99,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  fixedChipText: {
    fontSize: 11.5,
    fontWeight: '700',
    color: colors.emeraldInk,
  },
  removeCustomBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: colors.dangerBg,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  twoInputRow: {
    flexDirection: 'row',
    gap: 10,
  },
  fieldCaption: {
    fontSize: 12,
    fontWeight: '700',
    color: '#615d79',
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10,
  },
  filterChip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingHorizontal: 12,
    paddingVertical: 7,
    backgroundColor: colors.surface,
  },
  filterChipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  filterChipTextActive: {
    color: colors.white,
  },
  detailName: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
    marginBottom: 4,
  },
  detailLine: {
    fontSize: 13.5,
    color: colors.ink,
  },
  scanError: {
    color: colors.dangerText,
    fontSize: 12.5,
    marginTop: 8,
  },
  userQrCamera: {
    height: 300,
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 12,
    backgroundColor: colors.navy,
  },
});
