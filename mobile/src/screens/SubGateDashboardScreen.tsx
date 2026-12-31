import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { isGateFieldEnabled } from '../gateCheckIn';
import { formatTranslated } from '../i18n';
import { colors } from '../theme';
import type { EntryRecord } from '../types';
import { BrandLockup, Icon } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import {
  Button,
  Card,
  Field,
  ModalSheet,
  SectionHeader,
} from '../components/UI';
import { downloadQrPosterPng, QrShowcaseCard, useQrDownloadRef } from '../components/QrDownload';
import { ManualEntryModal, GateTableModal } from './AdminDashboardScreen';
import { EntriesTable, FIXED_GATE_DETAIL_COLUMNS } from '../components/EntriesTable';
import { EntryMediaBadges } from '../components/CaptureModals';

export function SubGateDashboardScreen() {
  const {
    gates,
    entries,
    subAdmin,
    selectedGateId,
    qrType,
    toggleQrType,
    getGateQrPayload,
    refreshEntries,
    recordEntryExit,
    goBack,
    logout,
    toast,
    t,
    language,
  } = useApp();

  const [manualOpen, setManualOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterName, setFilterName] = useState('');
  const [filterMobile, setFilterMobile] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterRoom, setFilterRoom] = useState('');
  const [viewEntry, setViewEntry] = useState<EntryRecord | null>(null);
  const qrRef = useQrDownloadRef();

  const gateId = subAdmin?.targetId ?? selectedGateId;
  const gate = gates.find((g) => g.id === gateId) ?? gates[0] ?? null;

  useEffect(() => {
    if (!gateId) return;
    const refresh = () => void refreshEntries({ gateId, search: '' }).catch(() => {});
    refresh();
    const refreshTimer = setInterval(refresh, 5000);
    return () => clearInterval(refreshTimer);
  }, [gateId, refreshEntries]);

  const activeFilterCount = [filterName, filterMobile, filterLocation, filterRoom].filter((v) => v.trim()).length;

  const rows = entries.filter((e) => {
    if (gate && e.gateId !== gate.id) return false;
    const fName = filterName.trim().toLowerCase();
    const fMobile = filterMobile.trim().toLowerCase();
    const fLoc = filterLocation.trim().toLowerCase();
    const fRoom = filterRoom.trim().toLowerCase();
    if (fName && !e.name.toLowerCase().includes(fName)) return false;
    if (fMobile && !e.mobile.toLowerCase().includes(fMobile)) return false;
    if (fLoc && !String(e.details?.Location ?? '').toLowerCase().includes(fLoc)) return false;
    if (fRoom && !String(e.details?.['Room Number / House Number'] ?? '').toLowerCase().includes(fRoom)) return false;
    return true;
  });

  const appQrPayload = gate ? getGateQrPayload(gate, 'app') : 'idyee://gate';
  const browserQrPayload = gate ? getGateQrPayload(gate, 'browser') : 'https://idyee.app';
  const qrPayload = qrType === 'app' ? appQrPayload : browserQrPayload;

  const shareQr = async () => {
    if (!gate) return;
    try {
      await Share.share({
        title: `IDYEE ${gate.name} QR`,
        message: `IDYEE Gate QR (${gate.name} — ${qrType === 'app' ? 'FOR IDYEE APP' : 'FOR BROWSER'}): ${qrPayload}`,
      });
    } catch {
      toast(t('Unable to share QR'));
    }
  };

  const downloadQr = async () => {
    if (!gate) return;
    try {
      await downloadQrPosterPng({
        containerRef: qrRef,
        value: qrPayload,
        appValue: appQrPayload,
        browserValue: browserQrPayload,
        title: gate.name,
        subtitle: 'Gate Entry QR',
        qrType,
        kind: 'gate',
      });
      toast(`${gate.name} • ${t('QR downloaded')}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to download QR'));
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.shell}>
        <LinearGradient colors={['#072748', colors.purple]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.top}>
          <BrandLockup inverted compact />
          <Button
            title={t('Logout')}
            icon="logout"
            small
            variant="ghost"
            textColor={colors.white}
            onPress={() => void logout('adminChoices')}
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderColor: 'rgba(255,255,255,0.35)' }}
          />
        </LinearGradient>

        <View style={styles.langStrip}>
          <Pressable
            onPress={() => {
              if (!goBack()) void logout('adminChoices');
            }}
            style={({ pressed }) => [styles.backChip, pressed ? { opacity: 0.8 } : null]}
          >
            <Icon name="back" size={14} color={colors.white} />
            <Text style={styles.backChipText}>{t('Back')}</Text>
          </Pressable>
          <LanguageSwitcher variant="dark" compact />
        </View>

        <ScrollView contentContainerStyle={styles.body}>
          <Text style={styles.eyebrow}>{t('GATE SUB-ADMIN DASHBOARD')}</Text>
          <Text style={styles.heading}>{gate?.name ?? t('Assigned Gate')}</Text>
          <Text style={styles.sub}>{t('Guard Login')}: {subAdmin?.loginId ?? '—'}</Text>

          <QrShowcaseCard
            eyebrow="GATE ACCESS"
            title={gate?.name ?? t('Assigned Gate')}
            statusLabel="● Active"
            statusTone="green"
            containerRef={qrRef}
            value={qrPayload}
            appValue={appQrPayload}
            browserValue={browserQrPayload}
            qrType={qrType}
            label={gate?.name}
            size={160}
            onDownload={() => void downloadQr()}
            onSwitch={toggleQrType}
            onShare={shareQr}
            style={styles.cardGap}
          />

          <Card style={styles.cardGap}>
            <SectionHeader eyebrow={t('OPERATIONS')} title={t('Manage Gate')} />
            <View style={styles.btnRow}>
              <Button title={t('Manual Entry')} icon="plus" small onPress={() => setManualOpen(true)} style={{ flex: 1 }} />
              <Button title={t('Edit Columns')} icon="table" variant="secondary" small onPress={() => setTableOpen(true)} style={{ flex: 1 }} />
              <Button
                title={activeFilterCount ? `${t('Filter')} (${activeFilterCount})` : t('Filter')}
                icon="filter"
                variant="secondary"
                small
                onPress={() => setFilterOpen(true)}
              />
            </View>
          </Card>

          <Card style={styles.cardGap}>
            <SectionHeader eyebrow={t('LOGS')} title={formatTranslated(language, 'gateEntriesCount', { count: rows.length })} />
            <EntriesTable
              entries={rows}
              extraColumns={gate?.fields ?? []}
              enabledFixedDetails={gate
                ? FIXED_GATE_DETAIL_COLUMNS.filter((field) => isGateFieldEnabled(gate, field))
                : []}
              showExit={Boolean(gate?.exitEnabled)}
              onView={setViewEntry}
              emptyText="No entries for this gate yet."
            />
          </Card>
        </ScrollView>
      </View>

      <ManualEntryModal visible={manualOpen} gate={gate} onClose={() => setManualOpen(false)} />
      <GateTableModal visible={tableOpen} gate={gate} onClose={() => setTableOpen(false)} />

      <ModalSheet visible={filterOpen} title={t('Filter Gate Entries')} onClose={() => setFilterOpen(false)}>
        <Field label={t('Name')} value={filterName} onChangeText={setFilterName} placeholder={t('Enter visitor name')} />
        <Field label={t('Mobile')} value={filterMobile} onChangeText={setFilterMobile} placeholder={t('Enter mobile number')} keyboardType="phone-pad" />
        <Field label={t('Location')} value={filterLocation} onChangeText={setFilterLocation} placeholder={t('Enter location')} />
        <Field label={t('Room Number / House Number')} value={filterRoom} onChangeText={setFilterRoom} placeholder={t('e.g. A-204')} />
        <View style={styles.btnRow}>
          <Button
            title={t('Clear')}
            variant="secondary"
            onPress={() => {
              setFilterName('');
              setFilterMobile('');
              setFilterLocation('');
              setFilterRoom('');
              setFilterOpen(false);
            }}
            style={{ flex: 1 }}
          />
          <Button title={t('Apply')} onPress={() => setFilterOpen(false)} style={{ flex: 1 }} />
        </View>
      </ModalSheet>

      <ModalSheet visible={Boolean(viewEntry)} title={t('Entry Details')} onClose={() => setViewEntry(null)}>
        {viewEntry ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.entryName}>{viewEntry.name}</Text>
            <Text style={styles.line}>{t('Number')}: {viewEntry.mobile}</Text>
            <Text style={styles.line}>{t('Location')}: {viewEntry.details?.Location || '—'}</Text>
            <Text style={styles.line}>
              {t('Reason to Enter')}: {viewEntry.details?.['Reason to Enter'] ? t(viewEntry.details['Reason to Enter']) : '—'}
            </Text>
            <Text style={styles.line}>
              {t('Room Number / House Number')}: {viewEntry.details?.['Room Number / House Number'] || '—'}
            </Text>
            <Text style={styles.line}>{t('Date')}: {viewEntry.entryDate}</Text>
            <Text style={styles.line}>{t('Time')}: {viewEntry.entryTime}</Text>
            <Text style={styles.line}>{t('Exit')}: {viewEntry.exitTime || t('Still inside')}</Text>
            {viewEntry.details?.['Vehicle Number'] ? (
              <Text style={styles.line}>{t('Vehicle Number')}: {viewEntry.details['Vehicle Number']}</Text>
            ) : null}
            {Object.entries(viewEntry.details || {})
              .filter(
                ([k, v]) =>
                  v &&
                  !['Location', 'Reason to Enter', 'Room Number / House Number', 'Vehicle Number', 'Biometric', 'Face Photo', 'Vehicle Photo', 'Signature'].includes(k),
              )
              .map(([k, v]) => (
                <Text key={k} style={styles.line}>
                  {t(k)}: {v}
                </Text>
              ))}
            <EntryMediaBadges details={viewEntry.details} />
            <View style={styles.btnRow}>
              {!viewEntry.exitTime ? (
                <Button
                  title={t('Mark Exit')}
                  variant="green"
                  onPress={async () => {
                    await recordEntryExit(viewEntry.id);
                    toast(t('Exit time recorded'));
                    setViewEntry(null);
                  }}
                  style={{ flex: 1 }}
                />
              ) : null}
              <Button title={t('Close')} variant="secondary" onPress={() => setViewEntry(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : null}
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
  },
  shell: {
    flex: 1,
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#f5f9fe',
  },
  top: {
    paddingHorizontal: 18,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  langStrip: {
    backgroundColor: '#082b57',
    paddingHorizontal: 16,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.12)',
  },
  backChip: {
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
  backChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.white,
  },
  body: {
    padding: 16,
    paddingBottom: 40,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.subtle,
  },
  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 2,
  },
  sub: {
    fontSize: 12,
    color: colors.muted,
  },
  cardGap: {
    marginTop: 14,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 10,
  },
  entryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  entryName: {
    fontSize: 14.5,
    fontWeight: '700',
    color: colors.navy,
  },
  line: {
    fontSize: 13.5,
    color: colors.ink,
  },
});
