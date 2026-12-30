import React from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, OPTIONAL_GATE_FIELDS } from '../theme';
import { customFieldNames } from '../gateCheckIn';
import { useApp } from '../context/AppContext';
import type { EntryRecord } from '../types';
import { SignaturePreview } from './CaptureModals';
import { Button, EmptyState, Pill } from './UI';

export const FIXED_GATE_DETAIL_COLUMNS = [
  'Location',
  'Reason to Enter',
  'Room Number / House Number',
] as const;

interface EntriesTableProps {
  entries: EntryRecord[];
  maxVisibleRows?: number;
  extraColumns?: string[];
  enabledFixedDetails?: string[];
  showExit?: boolean;
  onView: (entry: EntryRecord) => void;
  emptyText?: string;
}

export function EntriesTable({
  entries,
  maxVisibleRows,
  extraColumns = [],
  enabledFixedDetails = [...FIXED_GATE_DETAIL_COLUMNS],
  showExit = true,
  onView,
  emptyText = 'No entries recorded yet.',
}: EntriesTableProps) {
  const { t } = useApp();
  const optionalCols = OPTIONAL_GATE_FIELDS.filter((col) => extraColumns.includes(col));
  const customCols = customFieldNames(extraColumns);
  const dynamicCols = [...optionalCols, ...customCols];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.table}>
        {/* Core columns plus enabled gate fields */}
        <View style={styles.headerRow}>
          <Text style={[styles.th, styles.colIndex]}>#</Text>
          <Text style={[styles.th, styles.colName]}>{t('Name')}</Text>
          <Text style={[styles.th, styles.colNumber]}>{t('Number')}</Text>
          {enabledFixedDetails.includes('Location') ? <Text style={[styles.th, styles.colLocation]}>{t('Location')}</Text> : null}
          {enabledFixedDetails.includes('Reason to Enter') ? <Text style={[styles.th, styles.colReason]}>{t('Reason to Enter')}</Text> : null}
          {enabledFixedDetails.includes('Room Number / House Number') ? <Text style={[styles.th, styles.colRoom]}>{t('Room / House No.')}</Text> : null}
          <Text style={[styles.th, styles.colDate]}>{t('Date')}</Text>
          <Text style={[styles.th, styles.colTime]}>{t('Time')}</Text>
          {dynamicCols.map((col) => (
            <Text key={col} style={[styles.th, styles.colOpt]}>
              {t(col)}
            </Text>
          ))}
          {showExit ? <Text style={[styles.th, styles.colExit]}>{t('Exit')}</Text> : null}
          <Text style={[styles.th, styles.colAction]}>{t('Action')}</Text>
        </View>

        <ScrollView
          nestedScrollEnabled
          scrollEnabled={Boolean(maxVisibleRows && entries.length > maxVisibleRows)}
          style={[styles.rowsViewport, maxVisibleRows ? { maxHeight: maxVisibleRows * 49 } : null]}
          showsVerticalScrollIndicator={Boolean(maxVisibleRows && entries.length > maxVisibleRows)}
        >
        {entries.length ? (
          entries.map((entry, idx) => (
            <View
              key={entry.id}
              style={[styles.dataRow, idx % 2 === 1 ? styles.dataRowAlt : null]}
            >
              <Text style={[styles.td, styles.colIndex, styles.mutedText]}>{idx + 1}</Text>

              <View style={[styles.colName, styles.nameCell]}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>
                    {(entry.name || '?').slice(0, 1).toUpperCase()}
                  </Text>
                </View>
                <Text style={styles.nameText} numberOfLines={1}>
                  {entry.name}
                </Text>
              </View>

              <Text style={[styles.td, styles.colNumber]} numberOfLines={1}>
                {entry.mobile}
              </Text>

              {enabledFixedDetails.includes('Location') ? (
                <Text style={[styles.td, styles.colLocation]} numberOfLines={1}>
                  {entry.details?.Location || '—'}
                </Text>
              ) : null}

              {enabledFixedDetails.includes('Reason to Enter') ? (
                <Text style={[styles.td, styles.colReason]} numberOfLines={1}>
                  {entry.details?.['Reason to Enter'] ? t(entry.details['Reason to Enter']) : '—'}
                </Text>
              ) : null}

              {enabledFixedDetails.includes('Room Number / House Number') ? (
                <Text style={[styles.td, styles.colRoom]} numberOfLines={1}>
                  {entry.details?.['Room Number / House Number'] || '—'}
                </Text>
              ) : null}

              <Text style={[styles.td, styles.colDate]} numberOfLines={1}>
                {entry.entryDate}
              </Text>

              <Text style={[styles.td, styles.colTime]} numberOfLines={1}>
                {entry.entryTime}
              </Text>

              {dynamicCols.map((col) => {
                const val = typeof entry.details?.[col] === 'string' ? entry.details[col] : '';
                if (col === 'Face Photo' || col === 'Vehicle Photo') {
                  return (
                    <View key={col} style={styles.colOpt}>
                      {val.startsWith('data:') || val.startsWith('file:') ? (
                        <Image source={{ uri: val }} style={styles.photoThumb} resizeMode="cover" />
                      ) : (
                        <Text style={styles.td}>—</Text>
                      )}
                    </View>
                  );
                }
                if (col === 'Signature') {
                  return (
                    <View key={col} style={styles.colOpt}>
                      {val ? <SignaturePreview value={val} width={88} height={32} /> : <Text style={styles.td}>—</Text>}
                    </View>
                  );
                }
                if (col === 'Biometric') {
                  return (
                    <View key={col} style={styles.colOpt}>
                      {val ? <Pill label={t('Verified')} tone="green" /> : <Text style={styles.td}>—</Text>}
                    </View>
                  );
                }
                return (
                  <Text key={col} style={[styles.td, styles.colOpt]} numberOfLines={1}>
                    {val || '—'}
                  </Text>
                );
              })}

              {showExit ? (
                <View style={styles.colExit}>
                  {entry.exitTime ? (
                    <Text style={styles.td} numberOfLines={1}>
                      {entry.exitTime}
                    </Text>
                  ) : (
                    <Pill label={t('Inside')} tone="green" />
                  )}
                </View>
              ) : null}

              <View style={styles.colAction}>
                <Button title={t('View')} variant="secondary" small onPress={() => onView(entry)} />
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <EmptyState text={t(emptyText)} />
          </View>
        )}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    minWidth: '100%',
  },
  table: {
    minWidth: '100%',
    borderWidth: 1,
    borderColor: '#d7e4f4',
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  rowsViewport: {
    flexGrow: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eaf2fc',
    borderBottomWidth: 1,
    borderBottomColor: '#d7e4f4',
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e6eff9',
    backgroundColor: colors.surface,
  },
  dataRowAlt: {
    backgroundColor: '#f6fafe',
  },
  th: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#1b3f6b',
    letterSpacing: 0.3,
    paddingRight: 10,
  },
  td: {
    fontSize: 12.5,
    color: '#223a56',
    paddingRight: 10,
  },
  mutedText: {
    color: colors.subtle,
    fontWeight: '700',
  },
  colIndex: { width: 40 },
  colName: { width: 164, paddingRight: 10 },
  colNumber: { width: 120 },
  colLocation: { width: 132 },
  colReason: { width: 136 },
  colRoom: { width: 132 },
  colDate: { width: 102 },
  colTime: { width: 92 },
  colOpt: { width: 124, paddingRight: 10, justifyContent: 'center' },
  colExit: { width: 100, paddingRight: 10, justifyContent: 'center' },
  colAction: { width: 78, alignItems: 'flex-start' },
  nameCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 28,
    height: 28,
    borderRadius: 99,
    backgroundColor: '#e4effc',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    color: '#0e4d9c',
    fontWeight: '800',
    fontSize: 11.5,
  },
  nameText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.navy,
    flexShrink: 1,
  },
  photoThumb: {
    width: 48,
    height: 34,
    borderRadius: 6,
    backgroundColor: '#eee',
  },
  emptyWrap: {
    paddingVertical: 10,
  },
});
