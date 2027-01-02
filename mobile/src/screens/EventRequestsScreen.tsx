import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { formatTranslated } from '../i18n';
import { colors } from '../theme';
import { BrandLockup, Icon } from '../components/Icon';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { Button, Card, EmptyState, Field, ModalSheet, Pill } from '../components/UI';
import { EventRequestsView } from '../components/EventRequestsView';

export function EventRequestsScreen() {
  const { width } = useWindowDimensions();
  const showHeaderLang = width >= 640;
  const {
    role,
    selectedEventId,
    selectedEventDetail,
    loadEventDetail,
    decideEventRequest,
    goBack,
    toast,
    t,
    language,
  } = useApp();

  const [filterOpen, setFilterOpen] = useState(false);
  const [filterDraft, setFilterDraft] = useState<Record<string, string>>({});
  const [appliedFilter, setAppliedFilter] = useState<Record<string, string>>({});
  const [pendingDecisionId, setPendingDecisionId] = useState<string | null>(null);

  const fallbackScreen = role === 'EVENT_SUBADMIN' ? 'subEventDashboard' : 'eventManage';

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
    const timer = setInterval(refresh, 5000);
    if (typeof window !== 'undefined') window.addEventListener('focus', refresh);
    if (typeof document !== 'undefined') document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      clearInterval(timer);
      if (typeof window !== 'undefined') window.removeEventListener('focus', refresh);
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, [selectedEventId, loadEventDetail, toast]);

  const ev = selectedEventDetail;
  const requests = ev?.requests ?? [];
  const pendingCount = requests.filter((r) => String(r.status).toUpperCase() === 'PENDING').length;

  const extraFields = Array.from(new Set([
    ...(ev?.fields ?? []),
    ...requests.flatMap((r) => Object.keys(r.data ?? {})),
  ])).filter(
    (field) =>
      !['name', 'full name', 'number', 'mobile', 'mobile number', 'phone', 'email', 'college', 'college name'].includes(
        field.trim().toLowerCase(),
      ),
  );
  const filterFields = ['Name', 'Number', 'Email', 'College name', ...extraFields];

  const handleDecide = async (requestId: string, approve: boolean) => {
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

  return (
    <View style={styles.root}>
      <View style={styles.topbar}>
        <BrandLockup compact />
        <View style={styles.topbarRight}>
          {showHeaderLang ? <LanguageSwitcher variant="light" compact /> : null}
          <Button
            title={t('Back to Event')}
            icon="back"
            variant="ghost"
            small
            onPress={() => goBack(fallbackScreen)}
          />
        </View>
      </View>

      {!showHeaderLang ? (
        <View style={styles.mobileLangBar}>
          <Pressable
            onPress={() => goBack(fallbackScreen)}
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
                <Text style={styles.eyebrow}>{t('APPROVALS')}</Text>
                <Text style={styles.title}>{t('All Event Requests')}</Text>
                <Text style={styles.sub}>
                  {ev.name} • {t('Event ID')}: {ev.eventCode}
                </Text>
              </View>
              <Pill label={`${pendingCount} ${t('Pending')}`} tone="amber" />
            </View>

            <Card>
              <EventRequestsView
                requests={requests}
                eventFields={ev.fields}
                advancedFilter={appliedFilter}
                onOpenFilter={() => {
                  setFilterDraft(appliedFilter);
                  setFilterOpen(true);
                }}
                pendingDecisionId={pendingDecisionId}
                onDecide={(requestId, approve) => void handleDecide(requestId, approve)}
                eyebrow="PARTICIPANT LIST"
                title="Requests"
              />
            </Card>
          </>
        )}
      </ScrollView>

      <ModalSheet visible={filterOpen} title={t('Filter Pending Requests')} onClose={() => setFilterOpen(false)}>
        {filterFields.map((field) => (
          <Field
            key={field}
            label={t(field)}
            value={filterDraft[field] ?? ''}
            onChangeText={(value) => setFilterDraft((prev) => ({ ...prev, [field]: value }))}
            placeholder={formatTranslated(language, 'searchField', { field: t(field) })}
          />
        ))}
        <View style={styles.filterActions}>
          <Button
            title={t('Clear Filter')}
            variant="secondary"
            onPress={() => {
              setAppliedFilter({});
              setFilterDraft({});
              setFilterOpen(false);
            }}
            style={{ flex: 1 }}
          />
          <Button
            title={t('Apply Filter')}
            onPress={() => {
              setAppliedFilter(filterDraft);
              setFilterOpen(false);
            }}
            style={{ flex: 1 }}
          />
        </View>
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
    maxWidth: 960,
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
  filterActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
});
