import React, { useEffect, useRef, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, REQUIRED_EVENT_ID_CARD_FIELDS } from '../theme';
import { BrandLockup, Icon } from '../components/Icon';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ModalSheet,
  Pill,
  SectionHeader,
} from '../components/UI';
import { downloadQrPosterPng, QrLabeledFrame, useQrDownloadRef } from '../components/QrDownload';
import { TEST_PREFILL_ENABLED } from '../testPrefill';

function isValidIsoDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function withRequiredEventCardFields(fields: string[] = []) {
  const required = new Set(REQUIRED_EVENT_ID_CARD_FIELDS.map((field) => field.toLowerCase()));
  const custom = fields.filter((field) => field.trim() && !required.has(field.trim().toLowerCase()));
  return [...REQUIRED_EVENT_ID_CARD_FIELDS, ...custom];
}

export function EventManageScreen({ isSubAdmin = false }: { isSubAdmin?: boolean }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 880;
  const {
    selectedEventId,
    selectedEventDetail,
    eventManageEntryKey,
    loadEventDetail,
    saveEventFields,
    updateEventSchedule,
    deleteEvent,
    decideEventRequest,
    getEventQrPayload,
    qrType,
    toggleQrType,
    go,
    logout,
    toast,
  } = useApp();

  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [fieldDraft, setFieldDraft] = useState<string[]>([]);
  const [newField, setNewField] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [filteredResultsOpen, setFilteredResultsOpen] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [schedStartDate, setSchedStartDate] = useState('');
  const [schedEndDate, setSchedEndDate] = useState('');
  const [schedStartTime, setSchedStartTime] = useState('');
  const [schedEndTime, setSchedEndTime] = useState('');
  const [schedBusy, setSchedBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [pendingDecisionId, setPendingDecisionId] = useState<string | null>(null);
  const lastHandledManageEntry = useRef(0);
  const eventQrRef = useQrDownloadRef();

  useEffect(() => {
    if (!selectedEventId) return;
    const refresh = () => {
      void loadEventDetail(selectedEventId).catch((e) =>
        toast(e instanceof Error ? e.message : 'Unable to load event'),
      );
    };
    refresh();
    const refreshTimer = setInterval(refresh, 5000);
    return () => clearInterval(refreshTimer);
  }, [selectedEventId, loadEventDetail, toast]);

  useEffect(() => {
    if (
      !isSubAdmin &&
      selectedEventDetail &&
      selectedEventId &&
      selectedEventDetail.id === selectedEventId &&
      eventManageEntryKey > lastHandledManageEntry.current
    ) {
      lastHandledManageEntry.current = eventManageEntryKey;
      setFieldDraft(withRequiredEventCardFields(selectedEventDetail.fields ?? []));
      setNewField(TEST_PREFILL_ENABLED ? 'Test Department' : '');
      setFieldsOpen(true);
    }
  }, [eventManageEntryKey, isSubAdmin, selectedEventDetail, selectedEventId]);

  const ev = selectedEventDetail;
  const pending = (ev?.requests ?? []).filter((r) => r.status === 'PENDING');
  const participants = ev?.participants ?? [];
  const scans = ev?.scans ?? [];

  const filteredParticipants = participants.filter((p) => {
    return Object.entries(filterValues).every(([k, v]) => {
      const needle = v.trim().toLowerCase();
      if (!needle) return true;
      return String(p.data?.[k] ?? '').toLowerCase().includes(needle);
    });
  });

  const handleOpenFields = () => {
    setFieldDraft(withRequiredEventCardFields(ev?.fields ?? []));
    setNewField(TEST_PREFILL_ENABLED ? 'Test Department' : '');
    setFieldsOpen(true);
  };

  const handleAddField = () => {
    const items = newField
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!items.length) return;
    setFieldDraft((prev) => {
      const next = [...prev];
      for (const item of items) {
        if (!next.some((f) => f.toLowerCase() === item.toLowerCase())) {
          next.push(item);
        }
      }
      return next;
    });
    setNewField('');
  };

  const handleSaveFields = async () => {
    if (!ev || !fieldDraft.length) {
      toast('Add at least one field');
      return;
    }
    try {
      await saveEventFields(ev.id, withRequiredEventCardFields(fieldDraft));
      setFieldsOpen(false);
      toast('Event ID card fields saved');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to save fields');
    }
  };

  const handleDecideRequest = async (requestId: string, approve: boolean) => {
    if (!ev || pendingDecisionId) return;
    setPendingDecisionId(requestId);
    try {
      await decideEventRequest(ev.id, requestId, approve);
      toast(approve ? 'Participant approved' : 'Request rejected');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to update request');
    } finally {
      setPendingDecisionId(null);
    }
  };

  const handleOpenSchedule = () => {
    if (!ev) return;
    setSchedStartDate(ev.startDate);
    setSchedEndDate(ev.endDate);
    setSchedStartTime(ev.startTime);
    setSchedEndTime(ev.endTime);
    setScheduleOpen(true);
  };

  const handleSaveSchedule = async () => {
    if (!ev) return;
    const sd = schedStartDate.trim();
    const ed = schedEndDate.trim();
    const st = schedStartTime.trim();
    const et = schedEndTime.trim();
    if (!sd || !ed || !st || !et) {
      toast('Complete all date and time fields');
      return;
    }
    if (!isValidIsoDate(sd) || !isValidIsoDate(ed)) {
      toast('Use YYYY-MM-DD format for dates');
      return;
    }
    if (ed < sd) {
      toast('End date cannot be before start date');
      return;
    }
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(st) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(et)) {
      toast('Use HH:MM format for times');
      return;
    }
    setSchedBusy(true);
    try {
      await updateEventSchedule(ev.id, {
        startDate: sd,
        endDate: ed,
        startTime: st,
        endTime: et,
      });
      setScheduleOpen(false);
      toast('Event schedule updated');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to update schedule');
    } finally {
      setSchedBusy(false);
    }
  };

  const shareEventQr = async () => {
    if (!ev) return;
    const payload = getEventQrPayload(ev.eventCode, qrType);
    try {
      await Share.share({
        title: `IDYEE ${ev.name} Event QR`,
        message: `IDYEE Event QR (${ev.name} — ${ev.eventCode} — ${qrType === 'app' ? 'FOR IDYEE APP' : 'FOR BROWSER'}): ${payload}`,
      });
    } catch {
      toast('Unable to share QR');
    }
  };

  const copyEventCode = async () => {
    if (!ev) return;
    try {
      await Clipboard.setStringAsync(ev.eventCode);
      toast('Event ID copied');
    } catch {
      toast('Unable to copy Event ID');
    }
  };

  const downloadEventQr = async () => {
    if (!ev) return;
    const payload = getEventQrPayload(ev.eventCode, qrType);
    try {
      await downloadQrPosterPng({
        containerRef: eventQrRef,
        value: payload,
        title: ev.name,
        subtitle: `Event ID: ${ev.eventCode}`,
        qrType,
      });
      toast(`Downloaded ${ev.name} (${qrType === 'app' ? 'APP' : 'BROWSER'} QR)`);
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Unable to download QR');
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.topbar}>
        <BrandLockup compact />
        <Button
          title={isSubAdmin ? 'Logout' : 'Back to Dashboard'}
          icon={isSubAdmin ? 'logout' : 'back'}
          variant="ghost"
          small
          onPress={() => (isSubAdmin ? void logout('adminChoices') : go('dashboard'))}
        />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {!ev ? (
          <Card>
            <EmptyState text="No event selected." />
          </Card>
        ) : (
          <>
            <View style={styles.head}>
              <View>
                <Text style={styles.eyebrow}>EVENT MANAGEMENT</Text>
                <Text style={styles.title}>{ev.name}</Text>
                <Text style={styles.sub}>Event ID: {ev.eventCode}</Text>
              </View>
              <Pill label={`${participants.length} Approved`} tone="green" />
            </View>

            <View style={[styles.grid, isWide ? { flexDirection: 'row' } : null]}>
              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow="SCHEDULE"
                  title="Event Details"
                  right={<Button title="Edit Time" icon="clock" variant="secondary" small onPress={handleOpenSchedule} />}
                />
                <Text style={styles.line}>
                  Start: <Text style={styles.bold}>{ev.startDate} • {ev.startTime}</Text>
                </Text>
                <Text style={styles.line}>
                  End: <Text style={styles.bold}>{ev.endDate} • {ev.endTime}</Text>
                </Text>
                <View style={styles.eventCodeRow}>
                  <Text style={[styles.line, { flex: 1 }]}>
                    Event ID Code: <Text style={[styles.bold, { color: colors.purple }]}>{ev.eventCode}</Text>
                  </Text>
                  <Button title="Copy ID" variant="secondary" small onPress={() => void copyEventCode()} />
                </View>
                <Text style={[styles.line, { marginTop: 8, marginBottom: 12 }]}>
                  Required ID Card Fields: {ev.fields.join(', ') || 'None yet'}
                </Text>
                <View style={styles.actions}>
                  <Button title="Create / Edit Event ID Card" icon="edit" variant="secondary" onPress={handleOpenFields} />
                  {!isSubAdmin ? (
                    <Button title="Delete Event" icon="trash" variant="danger" onPress={() => setDeleteOpen(true)} />
                  ) : null}
                </View>
              </Card>

              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader eyebrow="COMMON QR" title="Common Event QR" />
                <View style={[styles.qrRow, !isWide && styles.qrRowMobile]}>
                  <QrLabeledFrame
                    containerRef={eventQrRef}
                    value={getEventQrPayload(ev.eventCode, qrType)}
                    size={isWide ? 130 : 164}
                    qrType={qrType}
                    label={ev.eventCode}
                  />
                  <View style={isWide ? { flex: 1, minWidth: 160 } : styles.qrInfoMobile}>
                    <Text style={styles.sub}>
                      {qrType === 'app'
                        ? 'Labelled "FOR IDYEE APP" on download. Valid for repeated entry during the event.'
                        : 'Labelled "FOR BROWSER" on download. Valid for repeated entry during the event.'}
                    </Text>
                    <View style={styles.actions}>
                      <Button title="Download QR" icon="download" small onPress={() => void downloadEventQr()} />
                      <Button title="Share QR" icon="share" variant="secondary" small onPress={shareEventQr} />
                      <Button title="Flip QR" icon="refresh" variant="ghost" small onPress={toggleQrType} />
                    </View>
                  </View>
                </View>
              </Card>
            </View>

            <View style={[styles.grid, isWide ? { flexDirection: 'row' } : null, { marginTop: 16 }]}>
              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow="APPROVALS"
                  title="Pending Requests"
                  right={<Pill label={String(pending.length)} tone="amber" />}
                />
                {pending.length ? (
                  pending.map((r) => (
                    <View key={r.id} style={styles.activityItem}>
                      <Text style={styles.bold}>{r.data?.['Full Name'] || r.data?.Name || 'Participant'}</Text>
                      <Text style={styles.sub}>
                        {Object.entries(r.data || {})
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' • ')}
                      </Text>
                      <View style={styles.actions}>
                        <Button
                          title="Approve"
                          variant="green"
                          small
                          icon="check"
                          loading={pendingDecisionId === r.id}
                          disabled={pendingDecisionId !== null && pendingDecisionId !== r.id}
                          onPress={() => void handleDecideRequest(r.id, true)}
                        />
                        <Button
                          title="Reject"
                          variant="danger"
                          small
                          icon="close"
                          loading={pendingDecisionId === r.id}
                          disabled={pendingDecisionId !== null && pendingDecisionId !== r.id}
                          onPress={() => void handleDecideRequest(r.id, false)}
                        />
                      </View>
                    </View>
                  ))
                ) : (
                  <EmptyState text="No pending requests" />
                )}
              </Card>

              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow="ROSTER"
                  title="Total Participants"
                  right={
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Pill label={String(participants.length)} tone="green" />
                      <Button
                        title="Filter"
                        icon="filter"
                        variant="secondary"
                        small
                        onPress={() => {
                          setFilterValues(TEST_PREFILL_ENABLED ? participants[0]?.data ?? {
                            'Full Name': 'Rahul Sharma',
                            Name: 'Rahul Sharma',
                            Number: '9876543210',
                            Email: 'rahul.sharma@example.com',
                            'College name': 'Sunshine College',
                            Department: 'Computer Science',
                            'Roll No.': 'CS-204',
                          } : {});
                          setFilterOpen(true);
                        }}
                      />
                    </View>
                  }
                />
                {participants.length ? (
                  participants.map((p) => (
                    <View key={p.id} style={styles.activityItem}>
                      <Text style={styles.bold}>{p.data?.['Full Name'] || p.data?.Name || 'Participant'}</Text>
                      <Text style={styles.sub}>
                        {Object.entries(p.data || {})
                          .map(([k, v]) => `${k}: ${v}`)
                          .join(' • ')}
                      </Text>
                    </View>
                  ))
                ) : (
                  <EmptyState text="No approved participants yet." />
                )}
              </Card>
            </View>

            <Card style={{ marginTop: 16 }}>
              <SectionHeader
                eyebrow="ATTENDANCE LOG"
                title={`Event Entry Scans (${scans.length})`}
              />
              {scans.length ? (
                scans.map((s) => {
                  const participant = participants.find((p) => p.mobile === s.mobile);
                  const participantData = participant?.data ?? {};
                  return (
                    <View key={s.id} style={styles.activityItem}>
                      <View style={styles.scanRow}>
                        <Icon name="check" size={16} color={colors.emeraldInk} />
                        <Text style={[styles.bold, { flex: 1 }]}>
                          {participantData['Full Name'] || participantData.Name || s.name || 'Participant'}
                        </Text>
                        <Text style={styles.sub}>{s.scanDate} · {s.scanTime}</Text>
                      </View>
                      {Object.entries(participantData).length ? (
                        <Text style={styles.sub}>
                          {Object.entries(participantData)
                            .map(([k, v]) => `${k}: ${v}`)
                            .join(' · ')}
                        </Text>
                      ) : null}
                    </View>
                  );
                })
              ) : (
                <EmptyState text="Verified event QR scans will appear here." />
              )}
            </Card>
          </>
        )}
      </ScrollView>

      {/* Edit Event Date & Time Modal */}
      <ModalSheet visible={scheduleOpen} title="Edit Event Date & Time" onClose={() => setScheduleOpen(false)}>
        <View style={styles.inlineRow}>
          <Field
            label="Start Date"
            value={schedStartDate}
            onChangeText={setSchedStartDate}
            placeholder="YYYY-MM-DD"
            webInputType="date"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
          <Field
            label="End Date"
            value={schedEndDate}
            onChangeText={setSchedEndDate}
            placeholder="YYYY-MM-DD"
            webInputType="date"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.inlineRow}>
          <Field
            label="Start Time"
            value={schedStartTime}
            onChangeText={setSchedStartTime}
            placeholder="09:00"
            webInputType="time"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
          <Field
            label="End Time"
            value={schedEndTime}
            onChangeText={setSchedEndTime}
            placeholder="18:00"
            webInputType="time"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.actions}>
          <Button title="Cancel" variant="secondary" onPress={() => setScheduleOpen(false)} style={{ flex: 1 }} />
          <Button title="Save Schedule" loading={schedBusy} onPress={() => void handleSaveSchedule()} style={{ flex: 1 }} />
        </View>
      </ModalSheet>

      {/* Edit Event ID Card Modal */}
      <ModalSheet visible={fieldsOpen} title="Create / Edit Event ID Card" onClose={() => setFieldsOpen(false)}>
        <Text style={[styles.sub, { marginBottom: 10 }]}>Add all details required from participants.</Text>
        <View style={styles.inlineRow}>
          <TextInput
            value={newField}
            onChangeText={setNewField}
            onSubmitEditing={handleAddField}
            placeholder="e.g. Department, Roll No."
            placeholderTextColor={colors.subtle}
            style={styles.inlineInput}
          />
          <Button title="Add" small onPress={handleAddField} />
        </View>
        {fieldDraft.length ? (
          fieldDraft.map((f, idx) => (
            <View key={`${f}_${idx}`} style={styles.fieldChip}>
              <Text style={[styles.bold, { flex: 1 }]}>{f}</Text>
              {REQUIRED_EVENT_ID_CARD_FIELDS.some((required) => required.toLowerCase() === f.trim().toLowerCase()) ? (
                <Pill label="Required" tone="purple" />
              ) : (
                <Button
                  title="Remove"
                  variant="danger"
                  small
                  onPress={() => setFieldDraft((prev) => prev.filter((_, i) => i !== idx))}
                />
              )}
            </View>
          ))
        ) : (
          <EmptyState text="No fields added" />
        )}
        <Button title="Save Fields" fullWidth onPress={handleSaveFields} style={{ marginTop: 12 }} />
      </ModalSheet>

      {/* Delete Event Confirmation Modal */}
      <ModalSheet visible={deleteOpen} title="Delete Event" onClose={() => setDeleteOpen(false)}>
        <Text style={styles.line}>
          Are you sure you want to delete <Text style={styles.bold}>{ev?.name}</Text>? All requests, participants, and scan logs will be permanently removed.
        </Text>
        <View style={styles.actions}>
          <Button title="Cancel" variant="secondary" onPress={() => setDeleteOpen(false)} style={{ flex: 1 }} />
          <Button
            title="Delete Event"
            variant="danger"
            loading={deleteBusy}
            onPress={async () => {
              if (!ev) return;
              setDeleteBusy(true);
              try {
                await deleteEvent(ev.id);
                setDeleteOpen(false);
                toast(`${ev.name} deleted`);
                go('dashboard');
              } catch (e) {
                toast(e instanceof Error ? e.message : 'Unable to delete event');
              } finally {
                setDeleteBusy(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      {/* Filter Participants Modal */}
      <ModalSheet visible={filterOpen} title="Filter Participants" onClose={() => setFilterOpen(false)}>
        {(ev?.fields ?? []).map((f) => (
          <Field
            key={f}
            label={f}
            value={filterValues[f] ?? ''}
            onChangeText={(v) => setFilterValues((prev) => ({ ...prev, [f]: v }))}
            placeholder={`Search ${f}`}
          />
        ))}
        <Button
          title="Apply Filter"
          fullWidth
          onPress={() => {
            setFilterOpen(false);
            setFilteredResultsOpen(true);
          }}
          style={{ marginTop: 10 }}
        />
      </ModalSheet>

      <ModalSheet visible={filteredResultsOpen} title="Filtered Participants" onClose={() => setFilteredResultsOpen(false)}>
        <Text style={[styles.bold, { marginBottom: 10 }]}>{filteredParticipants.length} result(s)</Text>
        {filteredParticipants.length ? (
          filteredParticipants.map((p) => (
            <View key={p.id} style={styles.activityItem}>
              <Text style={styles.sub}>
                {Object.entries(p.data || {})
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' • ')}
              </Text>
            </View>
          ))
        ) : (
          <EmptyState text="No participants match those filters." />
        )}
      </ModalSheet>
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
  container: {
    padding: 18,
    paddingBottom: 40,
    maxWidth: 1200,
    width: '100%',
    alignSelf: 'center',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  eyebrow: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
    color: colors.subtle,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: colors.navy,
  },
  sub: {
    fontSize: 12.5,
    color: colors.muted,
    marginTop: 2,
  },
  grid: {
    gap: 16,
  },
  line: {
    fontSize: 13.5,
    color: colors.ink,
    marginVertical: 3,
  },
  eventCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 3,
  },
  bold: {
    fontWeight: '700',
    color: colors.navy,
  },
  qrRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    alignItems: 'center',
  },
  qrRowMobile: {
    width: '100%',
    flexDirection: 'column',
    alignItems: 'center',
  },
  qrInfoMobile: {
    width: '100%',
    alignSelf: 'stretch',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 10,
  },
  activityItem: {
    borderWidth: 1,
    borderColor: '#eeecf5',
    borderRadius: 14,
    padding: 12,
    marginVertical: 5,
    backgroundColor: '#f7fafe',
  },
  scanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  inlineRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 10,
  },
  inlineInput: {
    flex: 1,
    minWidth: 0,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.ink,
  },
  fieldChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.lavenderSoft,
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    borderRadius: 11,
    padding: 10,
    marginVertical: 4,
  },
});
