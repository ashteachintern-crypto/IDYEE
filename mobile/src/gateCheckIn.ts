import { FIXED_TABLE_COLUMNS, OPTIONAL_GATE_FIELDS } from './theme';
import type { AppMode, EntryRecord, Gate } from './types';

const builtInFields = new Set<string>([...FIXED_TABLE_COLUMNS, ...OPTIONAL_GATE_FIELDS, 'Exit']);
export const FIXED_GATE_FIELDS_CONFIG_MARKER = '__IDYEE_FIXED_GATE_FIELDS_CONFIGURED__';
builtInFields.add(FIXED_GATE_FIELDS_CONFIG_MARKER);

export function isGateFieldEnabled(gate: Gate, field: string): boolean {
  return !gate.customFields.includes(FIXED_GATE_FIELDS_CONFIG_MARKER) || gate.fields.includes(field);
}

// fields is the enabled list. customFields also contains saved, switched-off labels.
// Older gates can have enabled text fields stored only in fields.
export function customFieldNames(fields: string[]): string[] {
  return Array.from(new Set(fields.filter((name) => !builtInFields.has(name))));
}

export function entryDetails(
  gate: Gate,
  location: string,
  reason: string,
  room: string,
  extras: Record<string, string>,
): Record<string, string> {
  const details: Record<string, string> = {
    ...Object.fromEntries(gate.fields.map((key) => [key, typeof extras[key] === 'string' ? extras[key].trim() : ''])),
  };
  if (isGateFieldEnabled(gate, 'Location')) details.Location = location.trim();
  if (isGateFieldEnabled(gate, 'Reason to Enter')) details['Reason to Enter'] = reason.trim();
  if (isGateFieldEnabled(gate, 'Room Number / House Number')) details['Room Number / House Number'] = room.trim();
  return details;
}

export type GateScanResult =
  | { action: 'FORM_UPDATED'; gate: Gate }
  | { action: 'ENTRY_RECORDED' | 'EXIT_CONFIRMATION_REQUIRED'; gate: Gate; entry: EntryRecord };

type QrTarget = { kind: 'gate'; id: string; mode?: AppMode } | { kind: 'event'; code: string };

export function parseQrTarget(raw: string): QrTarget | null {
  const text = raw.trim();
  const match = text.match(/^(?:idyee:\/\/|(?:https?:\/\/[^/]+)?\/scan\/)(gate|event)\/([^/?#]+)\/?(?:[?#].*)?$/i);
  if (!match) return null;
  try {
    const value = decodeURIComponent(match[2]);
    if (match[1].toLowerCase() === 'event') return { kind: 'event', code: value };
    const org = text.match(/[?&]org=([^&#]+)/)?.[1];
    return { kind: 'gate', id: value, mode: org ? (org === 'org_demo' ? 'demo' : 'live') : undefined };
  } catch {
    return null;
  }
}

export function gateQrPayload(gateId: string, orgId: string, type: 'app' | 'browser'): string {
  const webUrl = process.env.EXPO_PUBLIC_WEB_URL?.trim().replace(/\/+$/, '')
    || (typeof window !== 'undefined' && window.location?.origin)
    || 'https://idyee.app';
  const base = type === 'browser' ? `${webUrl}/scan/gate/` : 'idyee://gate/';
  return `${base}${encodeURIComponent(gateId)}?org=${encodeURIComponent(orgId)}`;
}
