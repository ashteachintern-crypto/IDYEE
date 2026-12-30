import React, { useEffect, useState } from 'react';
import { Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { colors, OPTIONAL_GATE_FIELDS, todayIso } from '../theme';
import { customFieldNames, isGateFieldEnabled } from '../gateCheckIn';
import type { EntryRecord, SubAdminListItem } from '../types';
import { Icon } from '../components/Icon';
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
import { LocationMapPicker } from '../components/LocationMapPicker';
import { TEST_PREFILL_ENABLED } from '../testPrefill';
import { EntriesTable, FIXED_GATE_DETAIL_COLUMNS } from '../components/EntriesTable';
import { EntryMediaBadges } from '../components/CaptureModals';
import { AdminLayout } from './AdminLayout';
import { FilterEntriesModal } from './AdminDashboardScreen';

export function EntriesScreen() {
  const { entries, gates, filter, refreshEntries, recordEntryExit, toast, t } = useApp();
  const [filterOpen, setFilterOpen] = useState(false);
  const [viewEntry, setViewEntry] = useState<EntryRecord | null>(null);

  const customColumns = customFieldNames([
    ...gates.filter((g) => filter.gateId === 'ALL' || g.id === filter.gateId).flatMap((g) => g.fields),
    ...entries.flatMap((entry) => Object.keys(entry.details ?? {})),
  ]);
  const selectedGate = gates.find((gate) => gate.id === filter.gateId);
  const enabledFixedDetails = filter.gateId === 'ALL'
    ? FIXED_GATE_DETAIL_COLUMNS.filter((field) => gates.some((gate) => isGateFieldEnabled(gate, field)))
    : FIXED_GATE_DETAIL_COLUMNS.filter((field) => selectedGate && isGateFieldEnabled(selectedGate, field));

  useEffect(() => {
    void refreshEntries().catch((e) => toast(e instanceof Error ? e.message : t('Unable to load entries')));
    const refreshTimer = setInterval(() => {
      void refreshEntries().catch(() => {});
    }, 5000);
    return () => clearInterval(refreshTimer);
  }, [refreshEntries, t, toast]);

  return (
    <AdminLayout
      title="All Entries"
      subtitle="Search and review entry records across gates"
      actions={<Button title={t('Filter')} icon="filter" variant="secondary" small onPress={() => setFilterOpen(true)} />}
    >
      <Card>
        <SectionHeader
          eyebrow={filter.search ? `${t('SEARCH')}: "${filter.search}"` : t('RECORDS')}
          title={`${t('Entry Records')} (${entries.length})`}
        />
        <EntriesTable
          entries={entries}
          extraColumns={[...OPTIONAL_GATE_FIELDS, ...customColumns]}
          enabledFixedDetails={enabledFixedDetails}
          showExit
          onView={setViewEntry}
          emptyText="No records found matching your filter."
        />
      </Card>

      <FilterEntriesModal visible={filterOpen} onClose={() => setFilterOpen(false)} />

      <ModalSheet visible={Boolean(viewEntry)} title={t('Entry Details')} onClose={() => setViewEntry(null)}>
        {viewEntry ? (
          <View style={{ gap: 8 }}>
            <Text style={styles.detailTitle}>{viewEntry.name}</Text>
            <Text style={styles.detailLine}>{t('Number')}: {viewEntry.mobile}</Text>
            <Text style={styles.detailLine}>{t('Location')}: {viewEntry.details?.Location || '—'}</Text>
            <Text style={styles.detailLine}>
              {t('Reason to Enter')}: {viewEntry.details?.['Reason to Enter'] ? t(viewEntry.details['Reason to Enter']) : '—'}
            </Text>
            <Text style={styles.detailLine}>
              {t('Room Number / House Number')}: {viewEntry.details?.['Room Number / House Number'] || '—'}
            </Text>
            <Text style={styles.detailLine}>{t('Gate')}: {viewEntry.gateName}</Text>
            <Text style={styles.detailLine}>{t('Date')}: {viewEntry.entryDate}</Text>
            <Text style={styles.detailLine}>{t('Time')}: {viewEntry.entryTime}</Text>
            <Text style={styles.detailLine}>{t('Exit')}: {viewEntry.exitTime || t('Still inside')}</Text>
            {viewEntry.details?.['Vehicle Number'] ? (
              <Text style={styles.detailLine}>{t('Vehicle Number')}: {viewEntry.details['Vehicle Number']}</Text>
            ) : null}
            {Object.entries(viewEntry.details || {})
              .filter(
                ([k, v]) =>
                  v &&
                  !['Location', 'Reason to Enter', 'Room Number / House Number', 'Vehicle Number', 'Biometric', 'Face Photo', 'Vehicle Photo', 'Signature'].includes(k),
              )
              .map(([k, v]) => (
                <Text key={k} style={styles.detailLine}>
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
    </AdminLayout>
  );
}

export function SubAdminsScreen() {
  const { subAdminItems, refreshSubAdmins, saveSubAdminLogin, toast, t } = useApp();
  const [editing, setEditing] = useState<SubAdminListItem | null>(null);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void refreshSubAdmins().catch((e) => toast(e instanceof Error ? e.message : t('Unable to load sub-admins')));
  }, [refreshSubAdmins, t, toast]);

  const openEditor = (item: SubAdminListItem) => {
    setEditing(item);
    setLoginId(item.loginId ?? item.suggestedLoginId);
    setPassword('');
  };

  const handleSave = async () => {
    if (!editing || !loginId.trim() || password.length < 4) {
      toast(t('Enter Login ID and password (min 4 chars)'));
      return;
    }
    setBusy(true);
    try {
      await saveSubAdminLogin(editing.kind, editing.targetId, loginId.trim(), password);
      toast(t('Login credentials saved'));
      setEditing(null);
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to save login'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout title="Sub-Admin" subtitle="Create login credentials for each gate and event">
      <Card>
        <SectionHeader eyebrow={t('ACCESS CONTROL')} title={t('Gates & Events')} />
        {subAdminItems.length ? (
          subAdminItems.map((item) => (
            <View key={`${item.kind}_${item.targetId}`} style={styles.listCard}>
              <View style={[styles.iconTile, { backgroundColor: item.kind === 'gate' ? colors.emeraldSoft : colors.amberSoft }]}>
                <Icon
                  name={item.kind === 'gate' ? 'shield' : 'calendar'}
                  size={19}
                  color={item.kind === 'gate' ? colors.emeraldInk : colors.amberInk}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{item.name}</Text>
                <Text style={styles.sub}>
                  {item.kind === 'gate' ? t('Gate Sub-Admin') : t('Event Admin')}
                  {item.loginId ? ` • ${t('ID')}: ${item.loginId}` : ` • ${t('No login yet')}`}
                </Text>
              </View>
              <Button
                title={item.hasLogin ? t('Edit Login') : t('Create Login')}
                variant="secondary"
                small
                onPress={() => openEditor(item)}
              />
            </View>
          ))
        ) : (
          <EmptyState text={t('Create a gate or event first.')} />
        )}
      </Card>

      <ModalSheet visible={Boolean(editing)} title={editing ? `${t('Login')} • ${editing.name}` : t('Login')} onClose={() => setEditing(null)}>
        <Field label={t('Login ID')} value={loginId} onChangeText={setLoginId} autoCapitalize="none" />
        <Field label={t('Password')} value={password} onChangeText={setPassword} placeholder={t('Set password (min 4 chars)')} secureTextEntry />
        <Button title={t('Save Credentials')} fullWidth loading={busy} onPress={handleSave} style={{ marginTop: 12 }} />
      </ModalSheet>
    </AdminLayout>
  );
}

export function ReportScreen() {
  const { gates, exportReportCsv, toast, t } = useApp();
  const [from, setFrom] = useState(todayIso());
  const [to, setTo] = useState(todayIso());
  const [gateId, setGateId] = useState('ALL');
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleDownload = async () => {
    setBusy(true);
    try {
      const csv = await exportReportCsv(from.trim(), to.trim(), gateId);
      setPreview(csv);

      if (Platform.OS === 'web' && typeof document !== 'undefined') {
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `IDYEE-Report-${from}-to-${to}.csv`;
        link.click();
        URL.revokeObjectURL(url);
        toast(t('Report downloaded as CSV'));
      } else {
        await Share.share({
          title: `IDYEE-Report-${from}-to-${to}.csv`,
          message: csv,
        });
        toast(t('Report exported'));
      }
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to export report'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout title="Report" subtitle="Download CSV report for selected date range and gate">
      <Card style={{ maxWidth: 720 }}>
        <View style={styles.twoRow}>
          <Field label={t('Date From')} value={from} onChangeText={setFrom} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
          <Field label={t('Date To')} value={to} onChangeText={setTo} placeholder="YYYY-MM-DD" style={{ flex: 1 }} />
        </View>

        <Text style={styles.fieldCaption}>{t('Select Gate')}</Text>
        <View style={styles.chipWrap}>
          <Pressable
            onPress={() => setGateId('ALL')}
            style={[styles.chip, gateId === 'ALL' ? styles.chipActive : null]}
          >
            <Text style={[styles.chipText, gateId === 'ALL' ? styles.chipTextActive : null]}>{t('All Gates')}</Text>
          </Pressable>
          {gates.map((g) => (
            <Pressable
              key={g.id}
              onPress={() => setGateId(g.id)}
              style={[styles.chip, gateId === g.id ? styles.chipActive : null]}
            >
              <Text style={[styles.chipText, gateId === g.id ? styles.chipTextActive : null]}>{g.name}</Text>
            </Pressable>
          ))}
        </View>

        <Button title={t('Download Report (CSV)')} icon="download" loading={busy} onPress={handleDownload} style={{ marginTop: 12 }} />

        {preview ? (
          <View style={styles.csvBox}>
            <Text style={styles.csvTitle}>{t('Exported CSV Preview')}</Text>
            <Text style={styles.csvText}>{preview.slice(0, 600)}</Text>
          </View>
        ) : null}
      </Card>
    </AdminLayout>
  );
}

export function ProfileScreen() {
  const { admin, updateAdminProfile, deleteAccount, toast, t } = useApp();
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [org, setOrg] = useState(admin?.org ?? '');
  const [type, setType] = useState(admin?.type ?? '');
  const [address, setAddress] = useState(admin?.address ?? '');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(
    admin?.latitude != null && admin?.longitude != null
      ? { latitude: admin.latitude, longitude: admin.longitude }
      : null,
  );
  const [contact, setContact] = useState(admin?.contact ?? '');
  const [mobile, setMobile] = useState(admin?.mobile ?? '');
  const [email, setEmail] = useState(admin?.email ?? '');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (admin) {
      setOrg(admin.org);
      setType(admin.type);
      setAddress(admin.address);
      setCoords(
        admin.latitude != null && admin.longitude != null
          ? { latitude: admin.latitude, longitude: admin.longitude }
          : null,
      );
      setContact(admin.contact);
      setMobile(admin.mobile);
      setEmail(admin.email);
    }
  }, [admin]);

  const handleSave = async () => {
    setBusy(true);
    try {
      await updateAdminProfile({
        org: org.trim(),
        type: type.trim(),
        address: address.trim(),
        contact: contact.trim(),
        mobile: mobile.trim(),
        email: email.trim(),
        latitude: coords?.latitude ?? null,
        longitude: coords?.longitude ?? null,
      });
      toast(t('Profile updated'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to update profile'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout title="Profile" subtitle="Organization and registered contact details">
      <Card style={{ maxWidth: 720 }}>
        <SectionHeader eyebrow={t('ORGANIZATION')} title={t('Organization Profile')} />
        <Field label={t('Organization Name')} value={org} onChangeText={setOrg} />
        <Field label={t('Organization Type')} value={type} onChangeText={setType} />
        <Field label={t('Full Address')} value={address} onChangeText={setAddress} />
        <LocationMapPicker
          value={coords}
          onChange={setCoords}
          address={address}
          onAddressDetected={setAddress}
          onToast={toast}
        />
        <Field label={t('Contact Person')} value={contact} onChangeText={setContact} />
        <Field label={t('Mobile Number')} value={mobile} onChangeText={setMobile} keyboardType="phone-pad" />
        <Field label={t('Email Address')} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
        <Field label={t('Admin User ID')} value={admin?.userId ?? ''} onChangeText={() => {}} editable={false} />
        <NoticeBox text={t('Editing requires verification of the registered phone and email in production. Current build allows saving directly.')} />
        <Button title={t('Save Changes')} loading={busy} onPress={handleSave} />
      </Card>

      <Card style={{ maxWidth: 720, marginTop: 16 }}>
        <SectionHeader eyebrow={t('DANGER ZONE')} title={t('Delete Account')} />
        <Text style={[styles.sub, { marginBottom: 12 }]}>
          {t('Permanently delete your organization account along with all gates, entries, events, and sub-admin logins. This cannot be undone.')}
        </Text>
        <Button title={t('Delete Account')} icon="trash" variant="danger" onPress={() => setDeleteOpen(true)} />
      </Card>

      <ModalSheet visible={deleteOpen} title={t('Delete Account')} onClose={() => setDeleteOpen(false)}>
        <Text style={styles.detailLine}>
          {t('Are you sure you want to permanently delete')}{' '}
          <Text style={{ fontWeight: '700', color: colors.navy }}>{admin?.org || t('your account')}</Text>?{' '}
          {t('All data will be removed immediately.')}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title={t('Cancel')} variant="secondary" onPress={() => setDeleteOpen(false)} style={{ flex: 1 }} />
          <Button
            title={t('Delete Account')}
            variant="danger"
            loading={deleteBusy}
            onPress={async () => {
              setDeleteBusy(true);
              try {
                await deleteAccount();
                setDeleteOpen(false);
                toast(t('Account deleted'));
              } catch (e) {
                toast(e instanceof Error ? e.message : t('Unable to delete account'));
              } finally {
                setDeleteBusy(false);
              }
            }}
            style={{ flex: 1 }}
          />
        </View>
      </ModalSheet>
    </AdminLayout>
  );
}

export function SubscriptionScreen() {
  const { t } = useApp();
  const plans = [
    {
      name: 'Monthly Plan',
      price: 'Coming Soon',
      desc: 'Monthly subscription details will be available before Play Store billing launches.',
      features: ['Unlimited gates & QR codes', 'Sub-admin guard logins', 'CSV entry reports', 'Event ID cards'],
    },
    {
      name: 'Yearly Plan',
      price: 'Coming Soon',
      desc: 'Yearly subscription details will be available later with discounted billing.',
      features: ['Everything in Monthly', 'Priority support', 'Multi-location analytics', 'Custom branding'],
    },
  ];

  return (
    <AdminLayout title="Subscription" subtitle="Choose a plan for your organization">
      <View style={styles.planGrid}>
        {plans.map((p) => (
          <Card key={p.name} style={{ flex: 1, minWidth: 260 }}>
            <Pill label={t('PLAN PREVIEW')} tone="purple" />
            <Text style={styles.planTitle}>{t(p.name)}</Text>
            <Text style={styles.planPrice}>{t(p.price)}</Text>
            <Text style={styles.sub}>{t(p.desc)}</Text>
            <View style={{ marginTop: 14, gap: 8 }}>
              {p.features.map((f) => (
                <View key={f} style={styles.planFeature}>
                  <Icon name="check" size={16} color={colors.emeraldInk} />
                  <Text style={styles.detailLine}>{t(f)}</Text>
                </View>
              ))}
            </View>
          </Card>
        ))}
      </View>
    </AdminLayout>
  );
}

const HELP_ITEMS = [
  { title: 'Frequently Asked Questions', body: 'IDYEE streamlines QR-based gate and event entry for colleges, societies, offices, and libraries.' },
  { title: 'How IDYEE Works', body: 'Create gates or events, print or display QR codes, and scan using the IDYEE mobile app to record verified entry & exit.' },
  { title: 'Report an Issue', body: 'Describe any issue below and our team will review it.' },
  { title: 'Email Support', body: 'Official support email will be added before Play Store release.' },
  { title: 'Call Support', body: 'Official support phone number will be added before Play Store release.' },
  { title: 'Privacy Policy', body: 'Camera permission is used only for scanning gate/event QR codes. Location is used only when pinning an organization address. Visitor logs are stored securely in PostgreSQL.' },
  { title: 'Terms and Conditions', body: 'Organizations agree to manage visitor data responsibly and comply with applicable privacy laws.' },
];

export function HelpScreen() {
  const { submitSupportIssue, toast, t } = useApp();
  const [selected, setSelected] = useState<{ title: string; body: string } | null>(null);
  const [issueText, setIssueText] = useState(TEST_PREFILL_ENABLED ? 'Testing the support form from the demo app.' : '');
  const [contact, setContact] = useState(TEST_PREFILL_ENABLED ? 'tester@idyee.app' : '');
  const [busy, setBusy] = useState(false);

  const sendIssue = async () => {
    if (issueText.trim().length < 5) {
      toast(t('Please describe the issue'));
      return;
    }
    setBusy(true);
    try {
      await submitSupportIssue(selected?.title ?? 'Report an Issue', issueText.trim(), contact.trim());
      setIssueText(TEST_PREFILL_ENABLED ? 'Testing the support form from the demo app.' : '');
      setContact(TEST_PREFILL_ENABLED ? 'tester@idyee.app' : '');
      setSelected(null);
      toast(t('Support request submitted'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to send request'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminLayout title="Help & Support" subtitle="How can we help?">
      <Card style={{ maxWidth: 740 }}>
        <View style={{ alignItems: 'center', marginBottom: 18 }}>
          <View style={[styles.iconTile, { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.lavender }]}>
            <Icon name="help" size={26} color={colors.purple} />
          </View>
          <Text style={styles.planTitle}>{t('How can we help?')}</Text>
          <Text style={[styles.sub, { marginBottom: 12 }]}>{t('Get answers or connect with IDYEE support.')}</Text>
          <Button
            title={t('Chat with Support')}
            variant="green"
            icon="headset"
            onPress={() => setSelected({ title: 'Chat with Support', body: 'Live support chat is coming soon. Leave a message below to log a support ticket.' })}
          />
        </View>

        <SectionHeader eyebrow={t('RESOURCES')} title={t('Quick Help')} />
        {HELP_ITEMS.map((item) => (
          <View key={item.title} style={styles.listCard}>
            <Text style={[styles.title, { flex: 1 }]}>{t(item.title)}</Text>
            <Button title={t('Open')} variant="secondary" small onPress={() => setSelected(item)} />
          </View>
        ))}

        <NoticeBox text={t('Official email and phone details will be added before Play Store publication.')} />
      </Card>

      <ModalSheet visible={Boolean(selected)} title={selected ? t(selected.title) : ''} onClose={() => setSelected(null)}>
        <Text style={[styles.detailLine, { lineHeight: 20, marginBottom: 12 }]}>{selected ? t(selected.body) : ''}</Text>
        {(selected?.title === 'Report an Issue' || selected?.title === 'Chat with Support') ? (
          <>
            <Field label={t('Message')} value={issueText} onChangeText={setIssueText} placeholder={t('Describe your issue or question')} multiline />
            <Field label={t('Reply Email / Mobile')} value={contact} onChangeText={setContact} placeholder={t('Optional contact info')} />
            <Button title={t('Submit Ticket')} fullWidth loading={busy} onPress={sendIssue} style={{ marginTop: 10 }} />
          </>
        ) : (
          <Button title={t('Close')} fullWidth onPress={() => setSelected(null)} />
        )}
      </ModalSheet>
    </AdminLayout>
  );
}

export function NotificationsScreen() {
  const { notifications, refreshNotifications, sendNotification, toast, t } = useApp();
  const [composeOpen, setComposeOpen] = useState(false);
  const [title, setTitle] = useState(TEST_PREFILL_ENABLED ? 'IDYEE Test Announcement' : '');
  const [body, setBody] = useState(TEST_PREFILL_ENABLED ? 'This sample message is ready for a quick announcement test.' : '');

  useEffect(() => {
    void refreshNotifications().catch(() => {});
  }, [refreshNotifications]);

  const handleSend = async () => {
    if (!title.trim() || !body.trim()) {
      toast(t('Enter a title and message'));
      return;
    }
    try {
      await sendNotification(title.trim(), body.trim());
      setTitle(TEST_PREFILL_ENABLED ? 'IDYEE Test Announcement' : '');
      setBody(TEST_PREFILL_ENABLED ? 'This sample message is ready for a quick announcement test.' : '');
      setComposeOpen(false);
      toast(t('Notification posted'));
    } catch (e) {
      toast(e instanceof Error ? e.message : t('Unable to send notification'));
    }
  };

  return (
    <AdminLayout
      title="Notification"
      subtitle="Notifications sent by IDYEE"
      actions={<Button title={t('New Announcement')} icon="plus" small onPress={() => setComposeOpen(true)} />}
    >
      <Card style={{ maxWidth: 740 }}>
        {notifications.length ? (
          notifications.map((n) => (
            <View key={n.id} style={styles.listCard}>
              <View style={[styles.iconTile, { backgroundColor: colors.lavender }]}>
                <Icon name="bell" size={18} color={colors.purple} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.title}>{n.title}</Text>
                <Text style={styles.sub}>{n.body}</Text>
                <Text style={[styles.sub, { fontSize: 10, marginTop: 4 }]}>{n.createdAt.slice(0, 10)}</Text>
              </View>
            </View>
          ))
        ) : (
          <EmptyState text={t('No notifications yet')} />
        )}
      </Card>

      <ModalSheet visible={composeOpen} title={t('Send Announcement')} onClose={() => setComposeOpen(false)}>
        <Field label={t('Title')} value={title} onChangeText={setTitle} placeholder={t('e.g. Gate 2 Maintenance')} />
        <Field label={t('Message')} value={body} onChangeText={setBody} placeholder={t('Announcement details...')} multiline />
        <Button title={t('Post Notification')} fullWidth onPress={handleSend} style={{ marginTop: 10 }} />
      </ModalSheet>
    </AdminLayout>
  );
}

const styles = StyleSheet.create({
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 99,
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: colors.purpleMid,
    fontWeight: '800',
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.navy,
  },
  sub: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.navy,
  },
  detailLine: {
    fontSize: 13.5,
    color: colors.ink,
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#eeecf5',
    borderRadius: 14,
    padding: 13,
    marginVertical: 5,
    backgroundColor: colors.surface,
  },
  iconTile: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  twoRow: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
  },
  fieldCaption: {
    fontSize: 12,
    fontWeight: '700',
    color: '#615d79',
    marginTop: 8,
    marginBottom: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 99,
    paddingHorizontal: 13,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: colors.purple,
    borderColor: colors.purple,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
  },
  chipTextActive: {
    color: colors.white,
  },
  csvBox: {
    marginTop: 16,
    backgroundColor: '#f7f6fc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  csvTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.navy,
    marginBottom: 6,
  },
  csvText: {
    fontSize: 11.5,
    color: colors.ink,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
  },
  planGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  planTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.navy,
    marginTop: 10,
  },
  planPrice: {
    fontSize: 28,
    fontWeight: '800',
    color: colors.purple,
    marginVertical: 4,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
