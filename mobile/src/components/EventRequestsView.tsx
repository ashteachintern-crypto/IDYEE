import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useApp } from '../context/AppContext';
import { formatTranslated } from '../i18n';
import { colors } from '../theme';
import type { EventRequest } from '../types';
import { Icon } from './Icon';
import { Button, EmptyState, ModalSheet, Pill, SectionHeader } from './UI';

export type RequestStatusFilter = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

export function getPersonFilterValues(data: Record<string, string>, mobile: string): Record<string, string> {
  return {
    ...data,
    Name: data['Full Name'] || data.Name || 'Participant',
    Number: data.Number || data['Mobile Number'] || mobile,
    Email: data.Email || data.email || '',
    'College name': data['College name'] || data.College || '',
  };
}

export function matchesPersonFilter(values: Record<string, string>, filter: Record<string, string>): boolean {
  return Object.entries(filter).every(([field, query]) => {
    const needle = query.trim().toLowerCase();
    return !needle || String(values[field] ?? '').toLowerCase().includes(needle);
  });
}

function getRequestDetails(request: EventRequest, eventFields: string[], fallbackName: string) {
  const data = request.data ?? {};
  const name = data['Full Name'] || data.Name || fallbackName;
  const number = data.Number || data['Mobile Number'] || request.mobile || '';
  const email = data.Email || data.email || '';
  const college = data['College name'] || data.College || '';
  const reservedKeys = new Set([
    'name',
    'full name',
    'number',
    'mobile',
    'mobile number',
    'phone',
    'email',
    'college',
    'college name',
  ]);
  const orderedCustomKeys = Array.from(new Set([...eventFields, ...Object.keys(data)])).filter(
    (field) => field.trim() && !reservedKeys.has(field.trim().toLowerCase()),
  );
  const extraFields = orderedCustomKeys
    .map((key) => ({ key, value: String(data[key] ?? '').trim() }))
    .filter((entry) => Boolean(entry.value));

  const allFields = [
    { key: 'Name', value: name },
    { key: 'Number', value: number || '—' },
    { key: 'Email', value: email || '—' },
    { key: 'College name', value: college || '—' },
    ...orderedCustomKeys.map((key) => ({ key, value: String(data[key] ?? '').trim() || '—' })),
  ];

  return { name, number, email, college, extraFields, allFields };
}

function matchesSearchQuery(request: EventRequest, query: string): boolean {
  const needle = query.trim().toLowerCase();
  if (!needle) return true;
  const dataValues = Object.values(request.data ?? {}).map((value) => String(value ?? ''));
  const haystack = [request.mobile, request.status, ...dataValues].join(' ').toLowerCase();
  return haystack.includes(needle);
}

function getStatusMeta(status: string): { label: 'Pending' | 'Approved' | 'Rejected'; tone: 'amber' | 'green' | 'rose' } {
  const normalized = String(status).toUpperCase();
  if (normalized === 'APPROVED') return { label: 'Approved', tone: 'green' };
  if (normalized === 'REJECTED') return { label: 'Rejected', tone: 'rose' };
  return { label: 'Pending', tone: 'amber' };
}

const STATUS_TABS: Array<{
  key: RequestStatusFilter;
  label: string;
  activeBg: string;
  activeBorder: string;
  inactiveBg: string;
  inactiveBorder: string;
  inactiveText: string;
}> = [
  {
    key: 'ALL',
    label: 'All',
    activeBg: '#0c54b5',
    activeBorder: '#0c54b5',
    inactiveBg: '#e8f1fb',
    inactiveBorder: '#c9ddf5',
    inactiveText: '#0b4494',
  },
  {
    key: 'PENDING',
    label: 'Pending',
    activeBg: '#d97706',
    activeBorder: '#d97706',
    inactiveBg: '#fff5df',
    inactiveBorder: '#f6dfa9',
    inactiveText: '#b77400',
  },
  {
    key: 'APPROVED',
    label: 'Approved',
    activeBg: '#10b981',
    activeBorder: '#10b981',
    inactiveBg: '#e5fbf2',
    inactiveBorder: '#bdebd8',
    inactiveText: '#07875d',
  },
  {
    key: 'REJECTED',
    label: 'Rejected',
    activeBg: '#c04444',
    activeBorder: '#c04444',
    inactiveBg: '#fff1f1',
    inactiveBorder: '#f3dada',
    inactiveText: '#c04444',
  },
];

interface EventRequestsViewProps {
  requests: EventRequest[];
  eventFields: string[];
  advancedFilter?: Record<string, string>;
  onOpenFilter?: () => void;
  pendingDecisionId: string | null;
  onDecide: (requestId: string, approve: boolean) => void;
  previewLimit?: number;
  onViewAll?: () => void;
  eyebrow?: string;
  title?: string;
  showHeader?: boolean;
}

export function EventRequestsView({
  requests,
  eventFields,
  advancedFilter = {},
  onOpenFilter,
  pendingDecisionId,
  onDecide,
  previewLimit,
  onViewAll,
  eyebrow = 'APPROVALS',
  title = 'Pending Requests',
  showHeader = true,
}: EventRequestsViewProps) {
  const { language, t } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<RequestStatusFilter>('ALL');
  const [detailRequest, setDetailRequest] = useState<EventRequest | null>(null);

  const sortedRequests = useMemo(() => {
    const pendingItems = requests.filter((r) => String(r.status).toUpperCase() === 'PENDING');
    const decidedItems = requests.filter((r) => String(r.status).toUpperCase() !== 'PENDING');
    return [...pendingItems, ...decidedItems];
  }, [requests]);

  const filteredRequests = useMemo(() => {
    return sortedRequests.filter((request) => {
      const normalizedStatus = String(request.status).toUpperCase();
      if (statusFilter !== 'ALL' && normalizedStatus !== statusFilter) return false;
      if (!matchesSearchQuery(request, searchQuery)) return false;
      return matchesPersonFilter(getPersonFilterValues(request.data ?? {}, request.mobile), advancedFilter);
    });
  }, [advancedFilter, searchQuery, sortedRequests, statusFilter]);

  const displayedRequests = useMemo(() => {
    if (!previewLimit || previewLimit <= 0) return filteredRequests;
    return filteredRequests.slice(0, previewLimit);
  }, [filteredRequests, previewLimit]);

  const pendingCount = useMemo(
    () => requests.filter((r) => String(r.status).toUpperCase() === 'PENDING').length,
    [requests],
  );

  const emptyMessage = useMemo(() => {
    if (searchQuery.trim() || statusFilter !== 'ALL' || Object.values(advancedFilter).some((v) => v.trim())) {
      return t('No requests match this filter.');
    }
    return t('No pending requests');
  }, [advancedFilter, searchQuery, statusFilter, t]);

  const selectedDetail = detailRequest ? getRequestDetails(detailRequest, eventFields, t('Participant')) : null;
  const selectedStatus = detailRequest ? getStatusMeta(detailRequest.status) : null;

  return (
    <View style={styles.root}>
      {showHeader ? (
        <SectionHeader
          eyebrow={t(eyebrow)}
          title={t(title)}
          right={(
            <View style={styles.headerRight}>
              <Pill label={`${requests.length} ${t('Requests')}`} tone={pendingCount > 0 ? 'amber' : 'purple'} />
              {onOpenFilter ? (
                <Button title={t('Filter')} icon="filter" variant="secondary" small onPress={onOpenFilter} />
              ) : null}
            </View>
          )}
        />
      ) : null}

      <View style={styles.searchWrap}>
        <Icon name="search" size={16} color={colors.subtle} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={t('Search name, number, roll no. or college...')}
          placeholderTextColor={colors.subtle}
          style={styles.searchInput}
        />
        {searchQuery ? (
          <Pressable onPress={() => setSearchQuery('')} hitSlop={8} accessibilityLabel="Clear search">
            <Icon name="close" size={15} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.statusRow}>
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => setStatusFilter(tab.key)}
              style={({ pressed }) => [
                styles.statusChip,
                {
                  backgroundColor: active ? tab.activeBg : tab.inactiveBg,
                  borderColor: active ? tab.activeBorder : tab.inactiveBorder,
                  opacity: pressed ? 0.85 : 1,
                },
              ]}
            >
              <Text style={[styles.statusChipText, { color: active ? colors.white : tab.inactiveText }]}>
                {t(tab.label)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {displayedRequests.length ? (
        <View style={styles.cardsStack}>
          {displayedRequests.map((request) => {
            const info = getRequestDetails(request, eventFields, t('Participant'));
            const statusMeta = getStatusMeta(request.status);
            const isPending = String(request.status).toUpperCase() === 'PENDING';
            const lineOne = [info.number, info.email].filter(Boolean).join(' • ');
            const lineTwo = [info.college, ...info.extraFields.slice(0, 3).map((item) => item.value)]
              .filter(Boolean)
              .join(' • ');
            const decisionBusy = pendingDecisionId === request.id;
            const otherDecisionBusy = pendingDecisionId !== null && pendingDecisionId !== request.id;

            return (
              <View key={request.id} style={styles.requestCard}>
                <View style={styles.cardTopRow}>
                  <Text style={styles.cardName} numberOfLines={1}>
                    {info.name}
                  </Text>
                  <Pill label={t(statusMeta.label)} tone={statusMeta.tone} />
                </View>

                {lineOne ? (
                  <Text style={styles.cardMeta} numberOfLines={1}>
                    {lineOne}
                  </Text>
                ) : null}
                {lineTwo ? (
                  <Text style={styles.cardSubMeta} numberOfLines={2}>
                    {lineTwo}
                  </Text>
                ) : null}

                {isPending ? (
                  <View style={styles.cardActionRow}>
                    <Button
                      title={t('Approve')}
                      variant="green"
                      small
                      icon="check"
                      loading={decisionBusy}
                      disabled={otherDecisionBusy}
                      onPress={() => onDecide(request.id, true)}
                      style={styles.cardActionBtn}
                    />
                    <Button
                      title={t('Reject')}
                      variant="danger"
                      small
                      icon="close"
                      loading={decisionBusy}
                      disabled={otherDecisionBusy}
                      onPress={() => onDecide(request.id, false)}
                      style={styles.cardActionBtn}
                    />
                  </View>
                ) : null}

                <Pressable
                  onPress={() => setDetailRequest(request)}
                  hitSlop={6}
                  style={({ pressed }) => [styles.detailsLinkWrap, pressed ? { opacity: 0.72 } : null]}
                >
                  <Text style={styles.detailsLinkText}>{t('View all details →')}</Text>
                </Pressable>
              </View>
            );
          })}
        </View>
      ) : (
        <View style={styles.emptyWrap}>
          <EmptyState text={emptyMessage} />
        </View>
      )}

      <View style={styles.footerBar}>
        <Text style={styles.footerCountText}>
          {formatTranslated(language, 'showingRange', {
            shown: displayedRequests.length,
            total: filteredRequests.length,
          })}
        </Text>
        {onViewAll ? <Button title={t('View all →')} variant="secondary" small onPress={onViewAll} /> : null}
      </View>

      <ModalSheet
        visible={Boolean(detailRequest)}
        title={t('Request Details')}
        onClose={() => setDetailRequest(null)}
      >
        {detailRequest && selectedDetail && selectedStatus ? (
          <View style={styles.modalContent}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalName}>{selectedDetail.name}</Text>
              <Pill label={t(selectedStatus.label)} tone={selectedStatus.tone} />
            </View>

            <View style={styles.detailBox}>
              {selectedDetail.allFields.map((field) => (
                <View key={field.key} style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t(field.key)}</Text>
                  <Text style={styles.detailValue}>{field.value}</Text>
                </View>
              ))}
              {detailRequest.createdAt ? (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('Submitted')}</Text>
                  <Text style={styles.detailValue}>{detailRequest.createdAt.slice(0, 10)}</Text>
                </View>
              ) : null}
            </View>

            {String(detailRequest.status).toUpperCase() === 'PENDING' ? (
              <View style={styles.cardActionRow}>
                <Button
                  title={t('Approve')}
                  variant="green"
                  icon="check"
                  loading={pendingDecisionId === detailRequest.id}
                  disabled={pendingDecisionId !== null && pendingDecisionId !== detailRequest.id}
                  onPress={() => {
                    onDecide(detailRequest.id, true);
                    setDetailRequest(null);
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  title={t('Reject')}
                  variant="danger"
                  icon="close"
                  loading={pendingDecisionId === detailRequest.id}
                  disabled={pendingDecisionId !== null && pendingDecisionId !== detailRequest.id}
                  onPress={() => {
                    onDecide(detailRequest.id, false);
                    setDetailRequest(null);
                  }}
                  style={{ flex: 1 }}
                />
              </View>
            ) : null}

            <Button
              title={t('Close')}
              variant="secondary"
              fullWidth
              onPress={() => setDetailRequest(null)}
              style={{ marginTop: 10 }}
            />
          </View>
        ) : null}
      </ModalSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f4f8fe',
    borderWidth: 1,
    borderColor: '#cfe0f4',
    borderRadius: 999,
    paddingHorizontal: 14,
    minHeight: 42,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 9,
    fontSize: 13.5,
    color: colors.ink,
    minWidth: 0,
  },
  statusRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusChip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 6,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  cardsStack: {
    gap: 10,
  },
  requestCard: {
    backgroundColor: '#f8fbff',
    borderWidth: 1,
    borderColor: '#d8e6f6',
    borderRadius: 14,
    padding: 14,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  cardName: {
    flex: 1,
    fontSize: 15.5,
    fontWeight: '800',
    color: colors.navy,
  },
  cardMeta: {
    fontSize: 12.5,
    color: colors.muted,
    marginTop: 4,
  },
  cardSubMeta: {
    fontSize: 13,
    color: colors.ink,
    marginTop: 3,
  },
  cardActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  cardActionBtn: {
    flex: 1,
    borderRadius: 999,
  },
  detailsLinkWrap: {
    alignSelf: 'flex-start',
    marginTop: 10,
  },
  detailsLinkText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0c54b5',
  },
  emptyWrap: {
    paddingVertical: 8,
  },
  footerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
    marginTop: 2,
  },
  footerCountText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: colors.muted,
  },
  modalContent: {
    gap: 12,
  },
  modalTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  modalName: {
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    color: colors.navy,
  },
  detailBox: {
    backgroundColor: colors.lavenderSoft,
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    borderRadius: 14,
    padding: 12,
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingBottom: 6,
  },
  detailLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.muted,
  },
  detailValue: {
    flex: 1,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    color: colors.navy,
  },
});
