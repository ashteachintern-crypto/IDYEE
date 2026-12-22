import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme';
import type { EntryRecord } from '../types';
import { Icon } from './Icon';
import { Button, EmptyState, Pill } from './UI';

interface EntriesTableProps {
  entries: EntryRecord[];
  extraColumns?: string[];
  showDate?: boolean;
  onView: (entry: EntryRecord) => void;
  emptyText?: string;
}

export function EntriesTable({
  entries,
  extraColumns = [],
  showDate = false,
  onView,
  emptyText = 'No entries recorded yet.',
}: EntriesTableProps) {
  const customCols = Array.from(
    new Set(
      extraColumns.filter(
        (col) => col !== 'Camera Photo' && col !== 'Biometric' && col !== 'Mobile No.',
      ),
    ),
  );

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.table}>
        {/* Column Headings Row */}
        <View style={styles.headerRow}>
          <Text style={[styles.th, styles.colIndex]}>#</Text>
          <Text style={[styles.th, styles.colName]}>Name</Text>
          <Text style={[styles.th, styles.colMobile]}>Mobile No.</Text>
          <Text style={[styles.th, styles.colGate]}>Gate</Text>
          {showDate ? <Text style={[styles.th, styles.colDate]}>Date</Text> : null}
          {customCols.map((col) => (
            <Text key={col} style={[styles.th, styles.colCustom]} numberOfLines={1}>
              {col}
            </Text>
          ))}
          <Text style={[styles.th, styles.colTime]}>Entry Time</Text>
          <Text style={[styles.th, styles.colExit]}>Exit Time</Text>
          <Text style={[styles.th, styles.colAction]}>Action</Text>
        </View>

        {/* Data Rows */}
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

              <Text style={[styles.td, styles.colMobile]} numberOfLines={1}>
                {entry.mobile}
              </Text>

              <View style={[styles.colGate, styles.gateCell]}>
                <Icon name="pin" size={13} color={colors.purple} />
                <Text style={styles.gateText} numberOfLines={1}>
                  {entry.gateName}
                </Text>
              </View>

              {showDate ? (
                <Text style={[styles.td, styles.colDate]} numberOfLines={1}>
                  {entry.entryDate}
                </Text>
              ) : null}

              {customCols.map((col) => (
                <Text key={col} style={[styles.td, styles.colCustom]} numberOfLines={1}>
                  {entry.details?.[col] || '—'}
                </Text>
              ))}

              <Text style={[styles.td, styles.colTime]} numberOfLines={1}>
                {entry.entryTime}
              </Text>

              <View style={styles.colExit}>
                {entry.exitTime ? (
                  <Text style={styles.td} numberOfLines={1}>
                    {entry.exitTime}
                  </Text>
                ) : (
                  <Pill label="Inside" tone="green" />
                )}
              </View>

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
    borderColor: colors.line,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: colors.surface,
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
    paddingVertical: 11,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
  },
  dataRowAlt: {
    backgroundColor: '#fcfbff',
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
  colIndex: {
    width: 42,
  },
  colName: {
    width: 175,
    flexGrow: 1,
    paddingRight: 10,
  },
  colMobile: {
    width: 132,
  },
  colGate: {
    width: 116,
    paddingRight: 10,
  },
  colDate: {
    width: 108,
  },
  colCustom: {
    width: 136,
  },
  colTime: {
    width: 102,
  },
  colExit: {
    width: 108,
    paddingRight: 10,
    justifyContent: 'center',
  },
  colAction: {
    width: 82,
    alignItems: 'flex-start',
  },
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
  gateCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  gateText: {
    fontSize: 12.5,
    color: '#5b4db1',
    fontWeight: '600',
    flexShrink: 1,
  },
  emptyWrap: {
    paddingVertical: 10,
  },
});
