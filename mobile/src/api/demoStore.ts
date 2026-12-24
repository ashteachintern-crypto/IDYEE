import AsyncStorage from '@react-native-async-storage/async-storage';
import { csvCell, timeNowLabel, todayIso } from '../theme';
import type {
  AdminOrg,
  EntryRecord,
  EventItem,
  EventParticipant,
  EventRequest,
  EventScan,
  Gate,
  IndividualUser,
  NotificationItem,
} from '../types';

export interface DemoSubAdmin {
  id: string;
  kind: 'gate' | 'event';
  targetId: string;
  loginId: string;
  password: string;
}

export interface DemoDatabase {
  admin: AdminOrg & { password: string };
  gates: Gate[];
  entries: EntryRecord[];
  individual: IndividualUser;
  events: Array<
    EventItem & {
      requests: EventRequest[];
      participants: EventParticipant[];
      scans: EventScan[];
    }
  >;
  subAdmins: DemoSubAdmin[];
  notifications: NotificationItem[];
}

const DEMO_KEY = 'idyee_demo_db_v1';

export function createSeedDemoDb(): DemoDatabase {
  const today = todayIso();
  return {
    admin: {
      id: 'org_demo',
      userId: 'IDY-DEMO01',
      org: 'Sunshine Heights',
      type: 'College',
      address: 'Goregaon East, Mumbai, Maharashtra',
      latitude: 19.1663,
      longitude: 72.8526,
      contact: 'Admin',
      mobile: '+919800000001',
      email: 'demo@idyee.app',
      password: 'Demo@1234',
      plan: 'Coming Soon',
    },
    gates: [
      {
        id: 'g1',
        name: 'Gate 1',
        exitEnabled: true,
        fields: ['Vehicle Number'],
        customFields: [],
      },
    ],
    entries: [
      {
        id: 'e1',
        gateId: 'g1',
        gateName: 'Gate 1',
        name: 'Rahul Sharma',
        mobile: '9876543210',
        entryDate: today,
        entryTime: '10:30 AM',
        exitTime: null,
        details: {
          Location: 'Goregaon East',
          'Reason to Enter': 'Delivery',
          'Room Number / House Number': 'A-204',
          'Vehicle Number': 'MH-02-AB-1234',
        },
      },
    ],
    individual: {
      id: 'ind_demo',
      name: 'Rahul Sharma',
      mobile: '9876543210',
      location: 'Goregaon East',
      isVerified: true,
    },
    events: [
      {
        id: 'ev1',
        name: 'Ubuntu Fest',
        startDate: today,
        endDate: today,
        startTime: '09:00',
        endTime: '18:00',
        eventCode: 'UBUNTU26',
        fields: ['Name', 'Number', 'Email', 'College name', 'Department', 'Roll No.'],
        requests: [
          {
            id: 'req1',
            eventId: 'ev1',
            mobile: '8765432109',
            status: 'PENDING',
            data: {
              'Full Name': 'Amit Kumar',
              College: 'Sunshine College',
              Department: 'Computer Science',
              'Roll No.': 'CS-204',
            },
          },
        ],
        participants: [],
        scans: [],
      },
    ],
    subAdmins: [
      { id: 'sa1', kind: 'gate', targetId: 'g1', loginId: 'gate1demo', password: 'Gate@1234' },
      { id: 'sa2', kind: 'event', targetId: 'ev1', loginId: 'eventubuntu', password: 'Event@1234' },
    ],
    notifications: [
      {
        id: 'n1',
        title: 'Welcome to IDYEE Demo',
        body: 'Demo Admin IDY-DEMO01 / Demo@1234 • Gate Sub-Admin gate1demo / Gate@1234 • Event Admin eventubuntu / Event@1234',
        createdAt: new Date().toISOString(),
      },
    ],
  };
}

const ALLOWED_OPTIONAL_FIELDS = new Set([
  'Biometric',
  'Face Photo',
  'Signature',
  'Vehicle Number',
  'Vehicle Photo',
]);

export async function loadDemoDb(): Promise<DemoDatabase> {
  try {
    const raw = await AsyncStorage.getItem(DEMO_KEY);
    if (!raw) {
      const seed = createSeedDemoDb();
      await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as DemoDatabase;
    // Keep only one default gate (remove legacy seeded g2), strip legacy defaults, and preserve user-added customFields
    parsed.gates = (parsed.gates || [])
      .filter((g) => g.id !== 'g2')
      .map((g) => {
        const savedCustom = Array.from(new Set((g.customFields || []).map((c) => c.trim()).filter(Boolean)));
        const customSet = new Set<string>(savedCustom);
        return {
          ...g,
          customFields: savedCustom,
          fields: (g.fields || []).filter((f) => ALLOWED_OPTIONAL_FIELDS.has(f) || customSet.has(f)),
        };
      });
    parsed.entries = (parsed.entries || []).filter((e) => e.gateId !== 'g2');
    return parsed;
  } catch {
    return createSeedDemoDb();
  }
}

export async function saveDemoDb(db: DemoDatabase): Promise<void> {
  try {
    await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(db));
  } catch {
    // ignore storage errors
  }
}

export function buildDemoCsv(entries: EntryRecord[]): string {
  const fixedDetailKeys = ['Location', 'Reason to Enter', 'Room Number / House Number'];
  const optionalKeys = ['Biometric', 'Face Photo', 'Signature', 'Vehicle Number', 'Vehicle Photo'];
  const reserved = new Set([...fixedDetailKeys, ...optionalKeys]);
  const customKeys = Array.from(
    new Set(entries.flatMap((e) => Object.keys(e.details || {})).filter((k) => !reserved.has(k))),
  );
  const headers = [
    '#',
    'Name',
    'Number',
    'Location',
    'Reason to Enter',
    'Room Number / House Number',
    'Date',
    'Time',
    'Exit Time',
    'Gate',
    ...optionalKeys,
    ...customKeys,
  ];
  const formatOpt = (d: Record<string, string>, k: string) => {
    const val = d?.[k] ?? '';
    if (!val) return '';
    if (k === 'Face Photo' || k === 'Vehicle Photo') return val.startsWith('data:') ? 'Captured' : val;
    if (k === 'Signature') return val.startsWith('sig:') ? 'Signed' : val;
    return val;
  };
  const rows = entries.map((e, idx) => [
    idx + 1,
    e.name,
    e.mobile,
    e.details?.Location ?? '',
    e.details?.['Reason to Enter'] ?? '',
    e.details?.['Room Number / House Number'] ?? '',
    e.entryDate,
    e.entryTime,
    e.exitTime ?? '',
    e.gateName,
    ...optionalKeys.map((k) => formatOpt(e.details || {}, k)),
    ...customKeys.map((k) => e.details?.[k] ?? ''),
  ]);
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function makeGateQr(gateId: string, type: 'app' | 'browser'): string {
  return type === 'browser'
    ? `https://idyee.app/scan/gate/${encodeURIComponent(gateId)}?org=org_demo`
    : `idyee://gate/${encodeURIComponent(gateId)}?org=org_demo`;
}

export function makeEventQr(eventCode: string, type: 'app' | 'browser'): string {
  return type === 'browser'
    ? `https://idyee.app/scan/event/${encodeURIComponent(eventCode)}`
    : `idyee://event/${encodeURIComponent(eventCode)}`;
}

export function makeEntryNow(gate: Gate, name: string, mobile: string, details: Record<string, string>): EntryRecord {
  return {
    id: `e_${Date.now()}`,
    gateId: gate.id,
    gateName: gate.name,
    name,
    mobile,
    entryDate: todayIso(),
    entryTime: timeNowLabel(),
    exitTime: null,
    details,
  };
}
