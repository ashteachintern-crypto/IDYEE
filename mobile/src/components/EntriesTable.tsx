import React from 'react';
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, OPTIONAL_GATE_FIELDS } from '../theme';
import { customFieldNames } from '../gateCheckIn';
import type { EntryRecord } from '../types';
import { SignaturePreview } from './CaptureModals';
import { Button, EmptyState, Pill } from './UI';

interface EntriesTableProps {
  entries: EntryRecord[];
  maxVisibleRows?: number;
  extraColumns?: string[];
  showExit?: boolean;
  onView: (entry: EntryRecord) => void;
  emptyText?: string;
}

export function EntriesTable({
  entries,
  maxVisibleRows,
  extraColumns = [],
  showExit = true,
  onView,
  emptyText = 'No entries recorded yet.',
}: EntriesTableProps) {
  const { width } = useWindowDimensions();
  const isMobile = width < 700;
  const optionalCols = OPTIONAL_GATE_FIELDS.filter((col) => extraColumns.includes(col));
  const customCols = customFieldNames(extraColumns);
  const dynamicCols = [...optionalCols, ...customCols];

  if (isMobile) {
    return (
      <ScrollView
        nestedScrollEnabled
        scrollEnabled={Boolean(maxVisibleRows && entries.length > maxVisibleRows)}
        style={maxVisibleRows ? { maxHeight: maxVisibleRows * 166 } : null}
        showsVerticalScrollIndicator={Boolean(maxVisibleRows && entries.length > maxVisibleRows)}
      >
        {entries.length ? (
          entries.map((entry, idx) => (
            <View key={entry.id} style={[styles.mobileEntryCard, idx % 2 ? styles.mobileEntryCardAlt : null]}>
              <View style={styles.mobileEntryHeader}>
                <View style={styles.mobileNameCell}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{(entry.name || '?').slice(0, 1).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.mobileFactLabel}>Name</Text>
                    <Text style={styles.nameText} numberOfLines={1}>{entry.name}</Text>
                  </View>
                </View>
                <Button title="View" variant="secondary" small onPress={() => onView(entry)} />
              </View>

              <View style={styles.mobileFacts}>
                <View style={styles.mobileFact}>
                  <Text style={styles.mobileFactLabel}>Number</Text>
                  <Text style={styles.mobileFactValue} numberOfLines={1}>{entry.mobile}</Text>
                </View>
                <View style={styles.mobileFact}>
                  <Text style={styles.mobileFactLabel}>Date</Text>
                  <Text style={styles.mobileFactValue} numberOfLines={1}>{entry.entryDate}</Text>
                </View>
                <View style={styles.mobileFact}>
                  <Text style={styles.mobileFactLabel}>Time</Text>
                  <Text style={styles.mobileFactValue} numberOfLines={1}>{entry.entryTime}</Text>
                </View>
              </View>

              {showExit ? (
                <View style={styles.mobileExitRow}>
                  <Text style={styles.mobileFactLabel}>Exit</Text>
                  {entry.exitTime ? <Text style={styles.mobileFactValue}>{entry.exitTime}</Text> : <Pill label="Inside" tone="green" />}
                </View>
              ) : null}

              <View style={styles.mobileDetails}>
                <Text style={styles.mobileDetailText}>Location: {entry.details?.Location || '—'}</Text>
                <Text style={styles.mobileDetailText}>Reason to Enter: {entry.details?.['Reason to Enter'] || '—'}</Text>
                <Text style={styles.mobileDetailText}>Room / House No.: {entry.details?.['Room Number / House Number'] || '—'}</Text>
                {dynamicCols.map((col) => {
                  const val = typeof entry.details?.[col] === 'string' ? entry.details[col] : '';
                  if (col === 'Face Photo' || col === 'Vehicle Photo') {
                    return (
                      <View key={col} style={styles.mobileDetailRow}>
                        <Text style={styles.mobileDetailText}>{col}:</Text>
                        {val.startsWith('data:') || val.startsWith('file:') ? (
                          <Image source={{ uri: val }} style={styles.photoThumb} resizeMode="cover" />
                        ) : <Text style={styles.mobileDetailText}>—</Text>}
                      </View>
                    );
                  }
                  if (col === 'Signature') {
                    return (
                      <View key={col} style={styles.mobileDetailRow}>
                        <Text style={styles.mobileDetailText}>{col}:</Text>
                        {val ? <SignaturePreview value={val} width={88} height={32} /> : <Text style={styles.mobileDetailText}>—</Text>}
                      </View>
                    );
                  }
                  if (col === 'Biometric') {
                    return (
                      <View key={col} style={styles.mobileDetailRow}>
                        <Text style={styles.mobileDetailText}>{col}:</Text>
                        {val ? <Pill label="Verified" tone="green" /> : <Text style={styles.mobileDetailText}>—</Text>}
                      </View>
                    );
                  }
                  return <Text key={col} style={styles.mobileDetailText}>{col}: {val || '—'}</Text>;
                })}
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <EmptyState text={emptyText} />
          </View>
        )}
      </ScrollView>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.table}>
        {/* Fixed 7 Columns + Enabled Optional Columns */}
        <View style={styles.headerRow}>
          <Text style={[styles.th, styles.colIndex]}>#</Text>
          <Text style={[styles.th, styles.colName]}>Name</Text>
          <Text style={[styles.th, styles.colNumber]}>Number</Text>
          <Text style={[styles.th, styles.colLocation]}>Location</Text>
          <Text style={[styles.th, styles.colReason]}>Reason to Enter</Text>
          <Text style={[styles.th, styles.colRoom]}>Room / House No.</Text>
          <Text style={[styles.th, styles.colDate]}>Date</Text>
          <Text style={[styles.th, styles.colTime]}>Time</Text>
          {dynamicCols.map((col) => (
            <Text key={col} style={[styles.th, styles.colOpt]}>
              {col}
            </Text>
          ))}
          {showExit ? <Text style={[styles.th, styles.colExit]}>Exit</Text> : null}
          <Text style={[styles.th, styles.colAction]}>Action</Text>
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

              <Text style={[styles.td, styles.colLocation]} numberOfLines={1}>
                {entry.details?.Location || '—'}
              </Text>

              <Text style={[styles.td, styles.colReason]} numberOfLines={1}>
                {entry.details?.['Reason to Enter'] || '—'}
              </Text>

              <Text style={[styles.td, styles.colRoom]} numberOfLines={1}>
                {entry.details?.['Room Number / House Number'] || '—'}
              </Text>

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
                      {val ? <Pill label="Verified" tone="green" /> : <Text style={styles.td}>—</Text>}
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
                    <Pill label="Inside" tone="green" />
                  )}
                </View>
              ) : null}

              <View style={styles.colAction}>
                <Button title="View" variant="secondary" small onPress={() => onView(entry)} />
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyWrap}>
            <EmptyState text={emptyText} />
          </View>
        )}
        </ScrollView>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mobileEntryCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 12,
    marginVertical: 5,
  },
  mobileEntryCardAlt: {
    backgroundColor: '#f7fafe',
  },
  mobileEntryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  mobileNameCell: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mobileFacts: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 10,
  },
  mobileFact: {
    width: '47%',
    minWidth: 110,
  },
  mobileFactLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: colors.subtle,
  },
  mobileFactValue: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: '600',
    color: colors.navy,
  },
  mobileExitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  mobileDetails: {
    gap: 4,
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  mobileDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mobileDetailText: {
    fontSize: 11.5,
    color: colors.muted,
  },
  scrollContent: {
    minWidth: '100%',
  },
  table: {
    minWidth: '100%',
    borderWidth: 1,
    borderColor: colors.line,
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
    backgroundColor: '#f5f3fc',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  dataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
  },
  dataRowAlt: {
    backgroundColor: '#f7fafe',
  },
  th: {
    fontSize: 11.5,
    fontWeight: '800',
    color: '#5b5282',
    letterSpacing: 0.3,
    paddingRight: 10,
  },
  td: {
    fontSize: 12.5,
    color: '#34304d',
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
    backgroundColor: colors.lavender,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: {
    color: colors.purpleMid,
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
