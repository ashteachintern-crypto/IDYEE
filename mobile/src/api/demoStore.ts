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
      org: 'Sunshine Heights Campus',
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
        fields: ['Mobile No.', 'Company Name'],
        customFields: [],
      },
      {
        id: 'g2',
        name: 'Gate 2',
        exitEnabled: false,
        fields: ['Mobile No.'],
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
        exitTime: '11:20 AM',
        details: { 'Company Name': 'Sunrise' },
      },
      {
        id: 'e2',
        gateId: 'g2',
        gateName: 'Gate 2',
        name: 'Amit Kumar',
        mobile: '8765432109',
        entryDate: today,
        entryTime: '09:45 AM',
        exitTime: null,
        details: {},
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
        fields: ['Full Name', 'College', 'Department', 'Roll No.'],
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

export async function loadDemoDb(): Promise<DemoDatabase> {
  try {
    const raw = await AsyncStorage.getItem(DEMO_KEY);
    if (!raw) {
      const seed = createSeedDemoDb();
      await AsyncStorage.setItem(DEMO_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw) as DemoDatabase;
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
  const detailKeys = Array.from(new Set(entries.flatMap((e) => Object.keys(e.details || {}))));
  const headers = ['Name', 'Mobile', 'Gate', 'Date', 'Entry Time', 'Exit Time', ...detailKeys];
  const rows = entries.map((e) => [
    e.name,
    e.mobile,
    e.gateName,
    e.entryDate,
    e.entryTime,
    e.exitTime ?? '',
    ...detailKeys.map((k) => e.details?.[k] ?? ''),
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
