import React, { useEffect, useState } from 'react';
import * as Clipboard from 'expo-clipboard';
import { Pressable, ScrollView, Share, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { formatTranslated } from '../i18n';
import { colors, REQUIRED_EVENT_ID_CARD_FIELDS } from '../theme';
import { BrandLockup, Icon } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import {
  Button,
  Card,
  EmptyState,
  Field,
  ModalSheet,
  NoticeBox,
  Pill,
  SectionHeader,
} from '../components/UI';
import { downloadQrPosterPng, QrShowcaseCard, useQrDownloadRef } from '../components/QrDownload';
import { TEST_PREFILL_ENABLED } from '../testPrefill';
import type { EventParticipant, EventRequest, EventScan } from '../types';

function getPersonFilterValues(data: Record<string, string>, mobile: string): Record<string, string> {
  return {
    ...data,
    Name: data['Full Name'] || data.Name || 'Participant',
    Number: data.Number || data['Mobile Number'] || mobile,
    Email: data.Email || data.email || '',
    'College name': data['College name'] || data.College || '',
  };
}

function matchesFilter(values: Record<string, string>, filter: Record<string, string>): boolean {
  return Object.entries(filter).every(([field, query]) => {
    const needle = query.trim().toLowerCase();
    return !needle || String(values[field] ?? '').toLowerCase().includes(needle);
  });
}

function withRequiredEventCardFields(fields: string[] = []) {
  const required = new Set(REQUIRED_EVENT_ID_CARD_FIELDS.map((field) => field.toLowerCase()));
  const custom = fields.filter((field) => field.trim() && !required.has(field.trim().toLowerCase()));
  return [...REQUIRED_EVENT_ID_CARD_FIELDS, ...custom];
}

export function EventManageScreen({ isSubAdmin = false }: { isSubAdmin?: boolean }) {
  const { width } = useWindowDimensions();
  const isWide = width >= 880;
  const showHeaderLang = width >= 640;
  const {
    selectedEventId,
    selectedEventDetail,
    eventCardEditorRequestId,
    clearEventCardEditorRequest,
    loadEventDetail,
    saveEventFields,
    updateEventSchedule,
    deleteEvent,
    decideEventRequest,
    sendEventAnnouncement,
    getEventQrPayload,
    qrType,
    toggleQrType,
    go,
    goBack,
    logout,
    toast,
    t,
    language,
  } = useApp();

  const [fieldsOpen, setFieldsOpen] = useState(false);
  const [fieldDraft, setFieldDraft] = useState<string[]>([]);
  const [newField, setNewField] = useState('');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleStartDate, setScheduleStartDate] = useState('');
  const [scheduleEndDate, setScheduleEndDate] = useState('');
  const [scheduleStartTime, setScheduleStartTime] = useState('');
  const [scheduleEndTime, setScheduleEndTime] = useState('');
  const [scheduleBusy, setScheduleBusy] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterTarget, setFilterTarget] = useState<'requests' | 'participants' | 'scans'>('participants');
  const [filterValues, setFilterValues] = useState<Record<string, string>>({});
  const [appliedFilters, setAppliedFilters] = useState<Record<'requests' | 'participants' | 'scans', Record<string, string>>>(() => ({
    requests: {},
    participants: {},
    scans: {},
  }));
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [pendingDecisionId, setPendingDecisionId] = useState<string | null>(null);
  const [announcementOpen, setAnnouncementOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annBusy, setAnnBusy] = useState(false);
  const eventQrRef = useQrDownloadRef();

  useEffect(() => {
    if (!selectedEventId) return;
    const refresh = () => {
      void loadEventDetail(selectedEventId).catch((e) =>
        toast(e instanceof Error ? e.message : 'Unable to load event'),
      );
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    refresh();
    const refreshTimer = setInterval(refresh, 5000);
    if (typeof window !== 'undefined') window.addEventListener('focus', refresh);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      clearInterval(refreshTimer);
      if (typeof window !== 'undefined') window.removeEventListener('focus', refresh);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [selectedEventId, loadEventDetail, toast]);

  useEffect(() => {
    if (
      !isSubAdmin &&
      eventCardEditorRequestId &&
      selectedEventId === eventCardEditorRequestId &&
      selectedEventDetail?.id === eventCardEditorRequestId
    ) {
      setFieldDraft(withRequiredEventCardFields(selectedEventDetail.fields ?? []));
      setNewField(TEST_PREFILL_ENABLED ? 'Test Department' : '');
      setFieldsOpen(true);
      clearEventCardEditorRequest();
    }
  }, [clearEventCardEditorRequest, eventCardEditorRequestId, isSubAdmin, selectedEventDetail, selectedEventId]);

  const ev = selectedEventDetail;
  const pending = (ev?.requests ?? []).filter((r) => String(r.status).toUpperCase() === 'PENDING');
  const participants = ev?.participants ?? [];
  const scans = ev?.scans ?? [];
  const eventDataFields = Array.from(new Set([
    ...(ev?.fields ?? []),
    ...pending.flatMap((request) => Object.keys(request.data ?? {})),
    ...participants.flatMap((participant) => Object.keys(participant.data ?? {})),
  ])).filter((field) => !['name', 'full name', 'number', 'mobile', 'mobile number', 'phone', 'email', 'college', 'college name']
    .includes(field.trim().toLowerCase()));
  const personFilterFields = ['Name', 'Number', 'Email', 'College name', ...eventDataFields];

  const filteredRequests = pending.filter((request) => matchesFilter(
    getPersonFilterValues(request.data, request.mobile),
    appliedFilters.requests,
  ));
  const filteredParticipants = participants.filter((participant) => matchesFilter(
    getPersonFilterValues(participant.data, participant.mobile),
    appliedFilters.participants,
  ));
  const filteredScans = scans.filter((scan) => {
    const participant = participants.find((item) => item.mobile === scan.mobile);
    return matchesFilter({
      ...getPersonFilterValues(participant?.data ?? {}, scan.mobile),
      Name: participant?.data?.['Full Name'] || participant?.data?.Name || scan.name || 'Participant',
      Date: scan.scanDate,
      Time: scan.scanTime,
    }, appliedFilters.scans);
  });

  const openFilter = (target: 'requests' | 'participants' | 'scans') => {
    setFilterTarget(target);
    setFilterValues(appliedFilters[target]);
    setFilterOpen(true);
  };

  const handleOpenFields = () => {
    setFieldDraft(withRequiredEventCardFields(ev?.fields ?? []));
    setNewField(TEST_PREFILL_ENABLED ? 'Test Department' : '');
    setFieldsOpen(true);
  };

  const handleOpenSchedule = () => {
    if (!ev) return;
    setScheduleStartDate(ev.startDate);
    setScheduleEndDate(ev.endDate);
    setScheduleStartTime(ev.startTime);
    setScheduleEndTime(ev.endTime);
    setScheduleOpen(true);
  };

  const handleSaveSchedule = async () => {
    if (!ev || scheduleBusy) return;
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/;
    const isCalendarDate = (value: string) => {
      if (!datePattern.test(value)) return false;
      const [year, month, day] = value.split('-').map(Number);
      const parsed = new Date(Date.UTC(year, month - 1, day));
      return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
    };
    if (!isCalendarDate(scheduleStartDate) || !isCalendarDate(scheduleEndDate)) {
      toast(t('Enter valid dates in YYYY-MM-DD format'));
      return;
    }
    if (scheduleEndDate < scheduleStartDate) {
      toast(t('End date cannot be before start date'));
      return;
    }
    if (!timePattern.test(scheduleStartTime) || !timePattern.test(scheduleEndTime)) {
      toast(t('Enter valid times in HH:MM format'));
      return;
    }
    if (scheduleEndDate === scheduleStartDate && scheduleEndTime <= scheduleStartTime) {
      toast(t('End time must be after start time when both dates match'));
      return;
    }

    setScheduleBusy(true);
    try {
      await updateEventSchedule(ev.id, {
        startDate: scheduleStartDate,
        endDate: scheduleEndDate,
        startTime: scheduleStartTime,
        endTime: scheduleEndTime,
      });
      setScheduleOpen(false);
      toast(t('Event schedule updated'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to update event schedule'));
    } finally {
      setScheduleBusy(false);
    }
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
      toast(t('Add at least one field'));
      return;
    }
    try {
      await saveEventFields(ev.id, withRequiredEventCardFields(fieldDraft));
      setFieldsOpen(false);
      toast(t('Event ID card fields saved'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to save fields'));
    }
  };

  const handleDecideRequest = async (requestId: string, approve: boolean) => {
    if (!ev || pendingDecisionId) return;
    setPendingDecisionId(requestId);
    try {
      await decideEventRequest(ev.id, requestId, approve);
      toast(t(approve ? 'Participant approved' : 'Request rejected'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to update request'));
    } finally {
      setPendingDecisionId(null);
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
      toast(t('Unable to share QR'));
    }
  };

  const copyEventCode = async () => {
    if (!ev) return;
    try {
      await Clipboard.setStringAsync(ev.eventCode);
      toast(t('Event ID copied'));
    } catch {
      toast(t('Unable to copy Event ID'));
    }
  };

  const downloadEventQr = async () => {
    if (!ev) return;
    const appPayload = getEventQrPayload(ev.eventCode, 'app');
    const browserPayload = getEventQrPayload(ev.eventCode, 'browser');
    const payload = qrType === 'app' ? appPayload : browserPayload;
    try {
      await downloadQrPosterPng({
        containerRef: eventQrRef,
        value: payload,
        appValue: appPayload,
        browserValue: browserPayload,
        title: ev.name,
        subtitle: `Event ID: ${ev.eventCode}`,
        qrType,
        kind: 'event',
      });
      toast(`${ev.name} • ${t('QR downloaded')}`);
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to download QR'));
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.topbar}>
        <BrandLockup compact />
        <View style={styles.topbarRight}>
          {showHeaderLang ? <LanguageSwitcher variant="light" compact /> : null}
          <Button
            title={t(isSubAdmin ? 'Logout' : 'Back to Dashboard')}
            icon={isSubAdmin ? 'logout' : 'back'}
            variant="ghost"
            small
            onPress={() => (isSubAdmin ? void logout('adminChoices') : goBack('dashboard'))}
          />
        </View>
      </View>

      {!showHeaderLang ? (
        <View style={styles.mobileLangBar}>
          <Pressable
            onPress={() => {
              if (isSubAdmin) {
                if (!goBack()) void logout('adminChoices');
              } else {
                goBack('dashboard');
              }
            }}
            style={({ pressed }) => [styles.mobileBackBtn, pressed ? { opacity: 0.78 } : null]}
          >
            <Icon name="back" size={14} color={colors.navy} />
            <Text style={styles.mobileBackText}>{t('Back')}</Text>
          </Pressable>
          <LanguageSwitcher variant="light" compact />
        </View>
      ) : null}

      <ScrollView contentContainerStyle={styles.container}>
        {!ev ? (
          <Card>
            <EmptyState text={t('No event selected.')} />
          </Card>
        ) : (
          <>
            <View style={styles.head}>
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{t('EVENT MANAGEMENT')}</Text>
                <Text style={styles.title}>{ev.name}</Text>
                <Text style={styles.sub}>{t('Event ID')}: {ev.eventCode}</Text>
              </View>
              <View style={styles.headRight}>
                <Pill label={`${participants.length} ${t('Approved')}`} tone="green" />
                <Button
                  title={t('New Announcement')}
                  icon="plus"
                  small
                  onPress={() => setAnnouncementOpen(true)}
                />
              </View>
            </View>

            <View style={[styles.grid, isWide ? { flexDirection: 'row' } : null]}>
              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow={t('SCHEDULE')}
                  title={t('Event Details')}
                />
                <Text style={styles.line}>
                  {t('Start')}: <Text style={styles.bold}>{ev.startDate} • {ev.startTime}</Text>
                </Text>
                <Text style={styles.line}>
                  {t('End')}: <Text style={styles.bold}>{ev.endDate} • {ev.endTime}</Text>
                </Text>
                <View style={styles.eventCodeRow}>
                  <Text style={[styles.line, { flex: 1 }]}>
                    {t('Event ID Code')}: <Text style={[styles.bold, { color: colors.purple }]}>{ev.eventCode}</Text>
                  </Text>
                  <Button title={t('Copy ID')} variant="secondary" small onPress={() => void copyEventCode()} />
                </View>
                <Text style={[styles.line, { marginTop: 8, marginBottom: 12 }]}>
                  {t('Required ID Card Fields')}: {ev.fields.map((f) => t(f)).join(', ') || t('None yet')}
                </Text>
                <View style={styles.actions}>
                  {!isSubAdmin ? (
                    <Button title={t('Edit Schedule')} icon="clock" variant="secondary" onPress={handleOpenSchedule} />
                  ) : null}
                  <Button title={t('Create / Edit Event ID Card')} icon="edit" variant="secondary" onPress={handleOpenFields} />
                  {!isSubAdmin ? (
                    <Button title={t('Delete Event')} icon="trash" variant="danger" onPress={() => setDeleteOpen(true)} />
                  ) : null}
                </View>
              </Card>

              <QrShowcaseCard
                eyebrow="EVENT ACCESS"
                title={ev.name}
                statusLabel={ev.eventCode}
                statusTone="purple"
                containerRef={eventQrRef}
                value={getEventQrPayload(ev.eventCode, qrType)}
                appValue={getEventQrPayload(ev.eventCode, 'app')}
                browserValue={getEventQrPayload(ev.eventCode, 'browser')}
                qrType={qrType}
                label={ev.eventCode}
                size={isWide ? 148 : 164}
                onDownload={() => void downloadEventQr()}
                onSwitch={toggleQrType}
                onShare={shareEventQr}
                style={isWide ? { flex: 1 } : undefined}
              />
            </View>

            <View style={[styles.grid, isWide ? { flexDirection: 'row' } : null, { marginTop: 16 }]}>
              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow={t('APPROVALS')}
                  title={t('Pending Requests')}
                  right={(
                    <View style={styles.sectionHeaderActions}>
                      <Pill label={String(pending.length)} tone="amber" />
                      <Button title={t('Filter')} icon="filter" variant="secondary" small onPress={() => openFilter('requests')} />
                    </View>
                  )}
                />
                <PendingRequestsTable
                  requests={filteredRequests}
                  fields={ev.fields}
                  emptyText={pending.length ? 'No requests match this filter.' : 'No pending requests'}
                  pendingDecisionId={pendingDecisionId}
                  onDecide={(requestId, approve) => void handleDecideRequest(requestId, approve)}
                />
              </Card>

              <Card style={isWide ? { flex: 1 } : null}>
                <SectionHeader
                  eyebrow={t('ROSTER')}
                  title={t('Total Participants')}
                  right={
                    <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
                      <Pill label={String(participants.length)} tone="green" />
                      <Button
                        title={t('Filter')}
                        icon="filter"
                        variant="secondary"
                        small
                        onPress={() => openFilter('participants')}
                      />
                    </View>
                  }
                />
                <EventParticipantsTable
                  participants={filteredParticipants}
                  fields={eventDataFields}
                  emptyText={participants.length ? 'No participants match this filter.' : 'No approved participants yet.'}
                />
              </Card>
            </View>

            <Card style={{ marginTop: 16 }}>
              <SectionHeader
                eyebrow={t('ATTENDANCE LOG')}
                title={formatTranslated(language, 'eventScansCount', { count: filteredScans.length })}
                right={<Button title={t('Filter')} icon="filter" variant="secondary" small onPress={() => openFilter('scans')} />}
              />
              <EventScansTable
                scans={filteredScans}
                participants={participants}
                fields={eventDataFields}
                emptyText={scans.length ? 'No event scans match this filter.' : 'Verified event QR scans will appear here.'}
              />
            </Card>
          </>
        )}
      </ScrollView>

      {/* Edit Event ID Card Modal */}
      <ModalSheet visible={fieldsOpen} title={t('Create / Edit Event ID Card')} onClose={() => setFieldsOpen(false)}>
        <Text style={[styles.sub, { marginBottom: 10 }]}>{t('Add all details required from participants.')}</Text>
        <View style={styles.inlineRow}>
          <TextInput
            value={newField}
            onChangeText={setNewField}
            onSubmitEditing={handleAddField}
            placeholder={t('e.g. Department, Roll No.')}
            placeholderTextColor={colors.subtle}
            style={styles.inlineInput}
          />
          <Button title={t('Add')} small onPress={handleAddField} />
        </View>
        {fieldDraft.length ? (
          fieldDraft.map((f, idx) => (
            <View key={`${f}_${idx}`} style={styles.fieldChip}>
              <Text style={[styles.bold, { flex: 1 }]}>{t(f)}</Text>
              {REQUIRED_EVENT_ID_CARD_FIELDS.some((required) => required.toLowerCase() === f.trim().toLowerCase()) ? (
                <Pill label={t('Required')} tone="purple" />
              ) : (
                <Button
                  title={t('Remove')}
                  variant="danger"
                  small
                  onPress={() => setFieldDraft((prev) => prev.filter((_, i) => i !== idx))}
                />
              )}
            </View>
          ))
        ) : (
          <EmptyState text={t('No fields added')} />
        )}
        <Button title={t('Save Fields')} fullWidth onPress={handleSaveFields} style={{ marginTop: 12 }} />
      </ModalSheet>

      <ModalSheet visible={scheduleOpen} title={t('Edit Event Schedule')} onClose={() => setScheduleOpen(false)}>
        <Text style={[styles.sub, { marginBottom: 10 }]}>{t('Update when this event starts and ends.')}</Text>
        <View style={styles.scheduleRow}>
          <Field
            label={t('Start Date')}
            value={scheduleStartDate}
            onChangeText={setScheduleStartDate}
            placeholder="YYYY-MM-DD"
            webInputType="date"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
          <Field
            label={t('Start Time')}
            value={scheduleStartTime}
            onChangeText={setScheduleStartTime}
            placeholder="HH:MM"
            webInputType="time"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
        </View>
        <View style={styles.scheduleRow}>
          <Field
            label={t('End Date')}
            value={scheduleEndDate}
            onChangeText={setScheduleEndDate}
            placeholder="YYYY-MM-DD"
            webInputType="date"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
          <Field
            label={t('End Time')}
            value={scheduleEndTime}
            onChangeText={setScheduleEndTime}
            placeholder="HH:MM"
            webInputType="time"
            autoCapitalize="none"
            style={{ flex: 1 }}
          />
        </View>
        <Button
          title={t('Save Schedule')}
          icon="check"
          fullWidth
          loading={scheduleBusy}
          onPress={() => void handleSaveSchedule()}
          style={{ marginTop: 10 }}
        />
      </ModalSheet>

      {/* Delete Event Confirmation Modal */}
      <ModalSheet visible={deleteOpen} title={t('Delete Event')} onClose={() => setDeleteOpen(false)}>
        <Text style={styles.line}>
          {t('Are you sure you want to delete')} <Text style={styles.bold}>{ev?.name}</Text>?{' '}
          {t('All requests, participants, and scan logs will be permanently removed.')}
        </Text>
        <View style={styles.actions}>
          <Button title={t('Cancel')} variant="secondary" onPress={() => setDeleteOpen(false)} style={{ flex: 1 }} />
          <Button
            title={t('Delete Event')}
            variant="danger"
            loading={deleteBusy}
            onPress={async () => {
              if (!ev) return;
              setDeleteBusy(true);
              try {
                await deleteEvent(ev.id);
                setDeleteOpen(false);
                toast(`${ev.name} • ${t('Deleted')}`);
                go('dashboard');
              } catch (e) {
                toast(e instanceof Error ? e.message : t('Unable to delete event'));
              } finally {
                setDeleteBusy(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      {/* Event Data Filter Modal */}
      <ModalSheet
        visible={filterOpen}
        title={t(filterTarget === 'requests' ? 'Filter Pending Requests' : filterTarget === 'scans' ? 'Filter Event Scans' : 'Filter Participants')}
        onClose={() => setFilterOpen(false)}
      >
        {(filterTarget === 'scans' ? ['Name', 'Number', 'Date', 'Time', ...eventDataFields] : personFilterFields).map((field) => (
          <Field
            key={field}
            label={t(field)}
            value={filterValues[field] ?? ''}
            onChangeText={(value) => setFilterValues((prev) => ({ ...prev, [field]: value }))}
            placeholder={formatTranslated(language, 'searchField', { field: t(field) })}
          />
        ))}
        <View style={styles.actions}>
          <Button
            title={t('Clear Filter')}
            variant="secondary"
            onPress={() => {
              setAppliedFilters((prev) => ({ ...prev, [filterTarget]: {} }));
              setFilterValues({});
              setFilterOpen(false);
            }}
            style={{ flex: 1 }}
          />
          <Button
            title={t('Apply Filter')}
            onPress={() => {
              setAppliedFilters((prev) => ({ ...prev, [filterTarget]: filterValues }));
              setFilterOpen(false);
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>

      <ModalSheet
        visible={announcementOpen}
        title={t('Send Announcement')}
        onClose={() => setAnnouncementOpen(false)}
      >
        <NoticeBox text={t('Only approved participants for this event will receive this notification.')} />
        <Field
          label={t('Title')}
          value={annTitle}
          onChangeText={setAnnTitle}
          placeholder={t('e.g. Gate / Schedule Update')}
        />
        <Field
          label={t('Message')}
          value={annBody}
          onChangeText={setAnnBody}
          placeholder={t('Announcement details...')}
          multiline
        />
        <Button
          title={t('Post Notification')}
          icon="bell"
          fullWidth
          loading={annBusy}
          onPress={async () => {
            if (!ev) return;
            if (annTitle.trim().length < 2 || annBody.trim().length < 2) {
              toast(t('Enter a title and message'));
              return;
            }
            setAnnBusy(true);
            try {
              const res = await sendEventAnnouncement(ev.id, annTitle.trim(), annBody.trim());
              setAnnTitle('');
              setAnnBody('');
              setAnnouncementOpen(false);
              toast(
                res.notifiedCount > 0
                  ? `${t('Notification posted')} (${res.notifiedCount})`
                  : t('No approved participants yet.'),
              );
            } catch (e) {
              toast(e instanceof Error ? e.message : t('Unable to send notification'));
            } finally {
              setAnnBusy(false);
            }
          }}
          style={{ marginTop: 10 }}
        />
      </ModalSheet>
    </View>
  );
}

interface EventTableColumn {
  key: string;
  label: string;
  width: number;
}

interface EventTableRow {
  id: string;
  values: Record<string, string>;
}

function EventDataTable({
  columns,
  rows,
  emptyText,
}: {
  columns: EventTableColumn[];
  rows: EventTableRow[];
  emptyText: string;
}) {
  const { t } = useApp();
  const tableWidth = 34 + columns.reduce((width, column) => width + column.width, 0);
  return (
    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator>
      <View style={[styles.requestTable, { width: tableWidth }]}>
        <View style={styles.requestHeaderRow}>
          <Text style={[styles.requestHeaderText, { width: 34 }]}>#</Text>
          {columns.map((column) => (
            <Text key={column.key} style={[styles.requestHeaderText, { width: column.width }]} numberOfLines={1}>
              {t(column.label)}
            </Text>
          ))}
        </View>
        {rows.length ? rows.map((row, index) => (
          <View key={row.id} style={[styles.requestDataRow, index % 2 ? styles.requestDataRowAlt : null]}>
            <Text style={[styles.requestCell, { width: 34 }]}>{index + 1}</Text>
            {columns.map((column) => (
              <Text
                key={column.key}
                style={[styles.requestCell, { width: column.width }, column.key === 'Name' ? styles.tableNameCell : null]}
                numberOfLines={1}
              >
                {row.values[column.key] || '—'}
              </Text>
            ))}
          </View>
        )) : (
          <View style={styles.requestEmpty}>
            <EmptyState text={t(emptyText)} />
          </View>
        )}
      </View>
    </ScrollView>
  );
}

function EventParticipantsTable({ participants, fields, emptyText }: {
  participants: EventParticipant[];
  fields: string[];
  emptyText: string;
}) {
  const columns: EventTableColumn[] = [
    { key: 'Name', label: 'Name', width: 150 },
    { key: 'Number', label: 'Number', width: 120 },
    { key: 'Email', label: 'Email', width: 165 },
    { key: 'College name', label: 'College name', width: 145 },
    ...fields.map((field) => ({ key: field, label: field, width: 140 })),
  ];
  const rows = participants.map((participant) => ({
    id: participant.id,
    values: getPersonFilterValues(participant.data ?? {}, participant.mobile),
  }));
  return <EventDataTable columns={columns} rows={rows} emptyText={emptyText} />;
}

function EventScansTable({
  scans,
  participants,
  fields,
  emptyText,
}: {
  scans: EventScan[];
  participants: EventParticipant[];
  fields: string[];
  emptyText: string;
}) {
  const columns: EventTableColumn[] = [
    { key: 'Name', label: 'Name', width: 150 },
    { key: 'Number', label: 'Number', width: 120 },
    { key: 'Date', label: 'Date', width: 110 },
    { key: 'Time', label: 'Time', width: 100 },
    ...fields.map((field) => ({ key: field, label: field, width: 140 })),
  ];
  const rows = scans.map((scan) => {
    const participant = participants.find((item) => item.mobile === scan.mobile);
    const values = getPersonFilterValues(participant?.data ?? {}, scan.mobile);
    return {
      id: scan.id,
      values: {
        ...values,
        Name: participant?.data?.['Full Name'] || participant?.data?.Name || scan.name || 'Participant',
        Number: scan.mobile,
        Date: scan.scanDate,
        Time: scan.scanTime,
      },
    };
  });
  return <EventDataTable columns={columns} rows={rows} emptyText={emptyText} />;
}

function PendingRequestsTable({
  requests,
  fields,
  emptyText,
  pendingDecisionId,
  onDecide,
}: {
  requests: EventRequest[];
  fields: string[];
  emptyText: string;
  pendingDecisionId: string | null;
  onDecide: (requestId: string, approve: boolean) => void;
}) {
  const { t } = useApp();
  const reservedFields = new Set([
    'name', 'full name', 'number', 'mobile', 'mobile number', 'phone', 'email', 'college', 'college name',
  ]);
  const additionalFields = Array.from(new Set([
    ...fields,
    ...requests.flatMap((request) => Object.keys(request.data ?? {})),
  ])).filter((field) => field.trim() && !reservedFields.has(field.trim().toLowerCase()));
  const tableWidth = 30 + 126 + 110 + 155 + 135 + 182 + additionalFields.length * 140;

  return (
    <ScrollView horizontal nestedScrollEnabled showsHorizontalScrollIndicator>
      <View style={[styles.requestTable, { width: tableWidth }]}>
        <View style={styles.requestHeaderRow}>
          <Text style={[styles.requestHeaderText, styles.requestIndexColumn]}>#</Text>
          <Text style={[styles.requestHeaderText, styles.requestNameColumn]}>{t('Name')}</Text>
          <Text style={[styles.requestHeaderText, styles.requestNumberColumn]}>{t('Number')}</Text>
          <Text style={[styles.requestHeaderText, styles.requestEmailColumn]}>{t('Email')}</Text>
          <Text style={[styles.requestHeaderText, styles.requestCollegeColumn]}>{t('College name')}</Text>
          {additionalFields.map((field) => (
            <Text key={field} style={[styles.requestHeaderText, styles.requestCustomColumn]} numberOfLines={1}>
              {t(field)}
            </Text>
          ))}
          <Text style={[styles.requestHeaderText, styles.requestActionColumn]}>{t('Actions')}</Text>
        </View>
        {requests.length ? requests.map((request, index) => {
          const data = request.data ?? {};
          return (
            <View key={request.id} style={[styles.requestDataRow, index % 2 ? styles.requestDataRowAlt : null]}>
              <Text style={[styles.requestCell, styles.requestIndexColumn]}>{index + 1}</Text>
              <Text style={[styles.requestCell, styles.requestNameColumn]} numberOfLines={1}>
                {data['Full Name'] || data.Name || t('Participant')}
              </Text>
              <Text style={[styles.requestCell, styles.requestNumberColumn]} numberOfLines={1}>
                {data.Number || data['Mobile Number'] || request.mobile || '—'}
              </Text>
              <Text style={[styles.requestCell, styles.requestEmailColumn]} numberOfLines={1}>
                {data.Email || data.email || '—'}
              </Text>
              <Text style={[styles.requestCell, styles.requestCollegeColumn]} numberOfLines={1}>
                {data['College name'] || data.College || '—'}
              </Text>
              {additionalFields.map((field) => (
                <Text key={field} style={[styles.requestCell, styles.requestCustomColumn]} numberOfLines={1}>
                  {data[field] || '—'}
                </Text>
              ))}
              <View style={[styles.requestActionColumn, styles.requestActions]}>
                <Button
                  title={t('Approve')}
                  variant="green"
                  small
                  icon="check"
                  loading={pendingDecisionId === request.id}
                  disabled={pendingDecisionId !== null && pendingDecisionId !== request.id}
                  onPress={() => onDecide(request.id, true)}
                />
                <Button
                  title={t('Reject')}
                  variant="danger"
                  small
                  icon="close"
                  loading={pendingDecisionId === request.id}
                  disabled={pendingDecisionId !== null && pendingDecisionId !== request.id}
                  onPress={() => onDecide(request.id, false)}
                />
              </View>
            </View>
          );
        }) : (
          <View style={styles.requestEmpty}>
            <EmptyState text={t(emptyText)} />
          </View>
        )}
      </View>
    </ScrollView>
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
  topbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mobileLangBar: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingHorizontal: 16,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mobileBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 5,
    backgroundColor: '#f1f6fd',
    borderWidth: 1,
    borderColor: '#cfe0f4',
  },
  mobileBackText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  headRight: {
    alignItems: 'flex-end',
    gap: 8,
    flexShrink: 0,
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
  actions: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 10,
  },
  sectionHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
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
  scheduleRow: {
    flexDirection: 'row',
    gap: 10,
  },
  requestTable: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  requestHeaderRow: {
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    backgroundColor: '#f3f7fc',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  requestDataRow: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
  },
  requestDataRowAlt: {
    backgroundColor: '#f7fafe',
  },
  requestEmpty: {
    paddingVertical: 12,
  },
  requestHeaderText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.muted,
    paddingRight: 8,
  },
  requestCell: {
    fontSize: 11.5,
    color: colors.navy,
    paddingRight: 8,
  },
  tableNameCell: {
    fontWeight: '700',
  },
  requestIndexColumn: { width: 30 },
  requestNameColumn: { width: 126, fontWeight: '700' },
  requestNumberColumn: { width: 110 },
  requestEmailColumn: { width: 155 },
  requestCollegeColumn: { width: 135 },
  requestCustomColumn: { width: 140 },
  requestActionColumn: { width: 182 },
  requestActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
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
