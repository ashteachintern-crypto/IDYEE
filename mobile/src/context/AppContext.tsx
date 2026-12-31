import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { BackHandler, Linking, Platform } from 'react-native';
import { ApiError, apiRequest, getDefaultApiUrl } from '../api/client';
import { gateQrPayload, parseQrTarget, type GateScanResult } from '../gateCheckIn';
import {
  buildDemoCsv,
  loadDemoDb,
  makeEntryNow,
  makeEventQr,
  saveDemoDb,
  type DemoDatabase,
} from '../api/demoStore';
import { getStoredItem, removeStoredItem, setStoredItem } from '../storage';
import { translate, type AppLanguage } from '../i18n';
import { REQUIRED_EVENT_ID_CARD_FIELDS, timeNowLabel, todayIso } from '../theme';
import type {
  AdminOrg,
  AppMode,
  AppScreen,
  DashboardStats,
  EntryRecord,
  EventItem,
  Gate,
  IndividualPassSummary,
  IndividualUser,
  MobileTab,
  NotificationItem,
  SubAdminListItem,
  SubAdminSession,
  UserRole,
} from '../types';

const TOKEN_KEY = 'idyee_jwt_token';
const API_URL_KEY = 'idyee_api_url';
const LANGUAGE_KEY = 'idyee_language';
const RETIRED_API_HOSTS = new Set(['idyee-backend.onrender.com']);

function isRetiredApiUrl(url: string): boolean {
  try {
    return RETIRED_API_HOSTS.has(new URL(url).hostname.toLowerCase());
  } catch {
    return url.toLowerCase().includes('idyee-backend.onrender.com');
  }
}

function withRequiredEventCardFields(fields: string[] = []): string[] {
  const required = new Set(REQUIRED_EVENT_ID_CARD_FIELDS.map((field) => field.toLowerCase()));
  const custom = fields.filter((field) => field.trim() && !required.has(field.trim().toLowerCase()));
  return [...REQUIRED_EVENT_ID_CARD_FIELDS, ...custom];
}

function withRequiredEventFields(event: EventItem): EventItem {
  return { ...event, fields: withRequiredEventCardFields(event.fields ?? []) };
}

export interface EntryFilter {
  gateId: string;
  search: string;
  name?: string;
  mobile?: string;
  location?: string;
  room?: string;
}

function matchesEntryFilter(entry: EntryRecord, filter: EntryFilter): boolean {
  const search = filter.search.trim().toLowerCase();
  const name = filter.name?.trim().toLowerCase() ?? '';
  const mobile = filter.mobile?.trim().toLowerCase() ?? '';
  const location = filter.location?.trim().toLowerCase() ?? '';
  const room = filter.room?.trim().toLowerCase() ?? '';

  return (
    (!search || entry.name.toLowerCase().includes(search) || entry.mobile.toLowerCase().includes(search)) &&
    (!name || entry.name.toLowerCase().includes(name)) &&
    (!mobile || entry.mobile.toLowerCase().includes(mobile)) &&
    (!location || String(entry.details?.Location ?? '').toLowerCase().includes(location)) &&
    (!room || String(entry.details?.['Room Number / House Number'] ?? '').toLowerCase().includes(room))
  );
}

interface AppContextValue {
  booting: boolean;
  mode: AppMode;
  apiUrl: string;
  setApiUrl: (u: string) => Promise<void>;
  screen: AppScreen;
  go: (s: AppScreen) => void;
  goBack: (fallbackScreen?: AppScreen) => boolean;
  canGoBack: boolean;
  eventCardEditorRequestId: string | null;
  openEventCardEditor: (eventId: string) => void;
  clearEventCardEditorRequest: () => void;
  mobileTab: MobileTab;
  setMobileTab: (t: MobileTab) => void;
  role: UserRole | null;
  token: string | null;
  admin: AdminOrg | null;
  subAdmin: SubAdminSession | null;
  individual: IndividualUser | null;
  gates: Gate[];
  entries: EntryRecord[];
  events: EventItem[];
  stats: DashboardStats;
  notifications: NotificationItem[];
  subAdminItems: SubAdminListItem[];
  selectedGateId: string | null;
  setSelectedGateId: (id: string | null) => void;
  selectedEventId: string | null;
  setSelectedEventId: (id: string | null) => void;
  selectedEventDetail: EventItem | null;
  qrType: 'app' | 'browser';
  toggleQrType: () => void;
  filter: EntryFilter;
  setFilter: (f: EntryFilter) => void;
  toast: (msg: string) => void;
  toastMessage: string | null;
  getGateQrPayload: (gate: Gate, type: 'app' | 'browser') => string;
  getEventQrPayload: (eventCode: string, type: 'app' | 'browser') => string;

  // Auth
  adminRegister: (payload: {
    org: string;
    type: string;
    address: string;
    latitude?: number | null;
    longitude?: number | null;
    contact: string;
    mobile: string;
    email: string;
    password: string;
  }) => Promise<AdminOrg>;
  adminLogin: (userId: string, password: string) => Promise<void>;
  subAdminLogin: (loginId: string, password: string) => Promise<void>;
  eventAdminLogin: (loginId: string, password: string) => Promise<void>;
  individualLogin: (name: string, mobile: string, location: string) => Promise<void>;
  requestRecoveryOtp: (userId: string) => Promise<{ maskedMobile?: string; maskedEmail?: string; devPhoneOtp?: string; devEmailOtp?: string }>;
  resetPasswordWithOtp: (userId: string, phoneOtp: string, emailOtp: string, newPassword: string) => Promise<void>;
  sendPhoneOtp: (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN') => Promise<{ devOtp?: string; resendCooldownSeconds?: number }>;
  verifyPhoneOtp: (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN', code: string) => Promise<boolean>;
  logout: (target?: AppScreen) => Promise<void>;

  // Data loaders
  refreshDashboard: () => Promise<void>;
  refreshEntries: (f?: EntryFilter) => Promise<EntryRecord[]>;
  loadEventDetail: (eventId: string) => Promise<EventItem | null>;
  refreshSubAdmins: () => Promise<void>;
  refreshNotifications: () => Promise<void>;
  refreshIndividualActivity: (scope?: 'all' | 'today') => Promise<EntryRecord[]>;
  pendingGateId: string | null;
  setPendingGateId: (id: string | null) => void;
  loadGateCheckIn: (gateId: string) => Promise<{ gate: Gate; openEntry: EntryRecord | null }>;
  loadAvailableGatesForScanner: () => Promise<Gate[]>;
  loadAvailableEventsForScanner: () => Promise<EventItem[]>;
  loadIndividualPasses: () => Promise<IndividualPassSummary>;

  // Mutations
  createGate: (name: string) => Promise<Gate>;
  deleteGate: (gateId: string) => Promise<void>;
  updateGateTable: (gateId: string, fields: string[], customFields: string[], exitEnabled: boolean) => Promise<Gate>;
  recordManualEntry: (gateId: string, name: string, mobile: string, details: Record<string, string>) => Promise<EntryRecord>;
  recordEntryExit: (entryId: string) => Promise<void>;
  saveSubAdminLogin: (kind: 'gate' | 'event', targetId: string, loginId: string, password: string) => Promise<void>;
  createEvent: (payload: { name: string; startDate: string; endDate: string; startTime: string; endTime: string }) => Promise<EventItem>;
  deleteEvent: (eventId: string) => Promise<void>;
  saveEventFields: (eventId: string, fields: string[]) => Promise<void>;
  updateEventSchedule: (
    eventId: string,
    payload: { startDate: string; endDate: string; startTime: string; endTime: string },
  ) => Promise<void>;
  decideEventRequest: (eventId: string, requestId: string, approve: boolean) => Promise<void>;
  updateAdminProfile: (payload: Omit<AdminOrg, 'id' | 'userId' | 'plan'>) => Promise<void>;
  deleteAccount: () => Promise<void>;
  sendEventAnnouncement: (eventId: string, title: string, body: string) => Promise<{ notifiedCount: number }>;
  exportReportCsv: (from: string, to: string, gateId: string) => Promise<string>;
  updateIndividualProfile: (name: string, mobile: string, location: string, reasonToEnter: string, roomNumber: string) => Promise<void>;
  saveIndividualEntryDefaults: (reasonToEnter: string, roomNumber: string) => Promise<void>;
  scanGateQr: (gate: Gate, details: Record<string, string>) => Promise<GateScanResult>;
  confirmIndividualExit: (entryId: string) => Promise<void>;
  lookupEventByCode: (eventCode: string) => Promise<EventItem>;
  sendEventRequest: (eventId: string, data: Record<string, string>) => Promise<void>;
  scanEventQr: (params: { eventId?: string; eventCode?: string }) => Promise<{ verified: boolean; message: string; participantName?: string; eventName?: string }>;
  submitSupportIssue: (category: string, message: string, contact: string) => Promise<void>;
  language: AppLanguage;
  setLanguage: (lang: AppLanguage) => Promise<void>;
  t: (text: string) => string;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [booting, setBooting] = useState(true);
  const [mode] = useState<AppMode>('live');
  const [apiUrl, setApiUrlState] = useState(getDefaultApiUrl());
  const [language, setLanguageState] = useState<AppLanguage>('en');
  const [screen, setScreen] = useState<AppScreen>('welcome');
  const [canGoBack, setCanGoBack] = useState(false);
  const [eventCardEditorRequestId, setEventCardEditorRequestId] = useState<string | null>(null);
  const [mobileTab, setMobileTabState] = useState<MobileTab>('Home');
  const screenRef = useRef<AppScreen>('welcome');
  const roleRef = useRef<UserRole | null>(null);
  const mobileTabRef = useRef<MobileTab>('Home');
  const historyRef = useRef<AppScreen[]>([]);
  const tabHistoryRef = useRef<MobileTab[]>([]);
  const popGuardRef = useRef(false);
  const [role, setRole] = useState<UserRole | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [admin, setAdmin] = useState<AdminOrg | null>(null);
  const [subAdmin, setSubAdmin] = useState<SubAdminSession | null>(null);
  const [individual, setIndividual] = useState<IndividualUser | null>(null);
  const [gates, setGates] = useState<Gate[]>([]);
  const [entries, setEntries] = useState<EntryRecord[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalEntries: 0,
    todayEntries: 0,
    activeVisits: 0,
    eventsCount: 0,
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [subAdminItems, setSubAdminItems] = useState<SubAdminListItem[]>([]);
  const [selectedGateId, setSelectedGateId] = useState<string | null>(null);
  const [pendingGateId, setPendingGateId] = useState<string | null>(null);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [selectedEventDetail, setSelectedEventDetail] = useState<EventItem | null>(null);
  const [qrType, setQrType] = useState<'app' | 'browser'>('browser');
  const [filter, setFilter] = useState<EntryFilter>({
    gateId: 'ALL',
    search: '',
    name: '',
    mobile: '',
    location: '',
    room: '',
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  screenRef.current = screen;
  roleRef.current = role;
  mobileTabRef.current = mobileTab;

  const demoRef = useRef<DemoDatabase | null>(null);
  const entriesRequest = useRef(0);
  const demoOtpRef = useRef<Map<string, { code: string; expiresAt: number; sentAt: number }>>(new Map());
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const ensureDemo = useCallback(async (): Promise<DemoDatabase> => {
    // Another tab on the same web origin may have saved fields or a new visit.
    if (Platform.OS === 'web' || !demoRef.current) {
      demoRef.current = await loadDemoDb();
    }
    return demoRef.current;
  }, []);

  const syncFromDemo = useCallback((db: DemoDatabase) => {
    const today = todayIso();
    setGates([...db.gates]);
    setEntries([...db.entries].reverse());
    setEvents(
      db.events.map((e) => ({
        ...withRequiredEventFields(e),
        _count: {
          requests: e.requests.filter((r) => r.status === 'PENDING').length,
          participants: e.participants.length,
          scans: e.scans.length,
        },
      })),
    );
    setStats({
      totalEntries: db.entries.length,
      todayEntries: db.entries.filter((e) => e.entryDate === today).length,
      activeVisits: db.entries.filter((e) => !e.exitTime).length,
      eventsCount: db.events.length,
    });
    setNotifications([...db.notifications]);
    setSubAdminItems([
      ...db.gates.map((g) => {
        const sub = db.subAdmins.find((s) => s.kind === 'gate' && s.targetId === g.id);
        return {
          kind: 'gate' as const,
          targetId: g.id,
          name: g.name,
          hasLogin: Boolean(sub),
          loginId: sub?.loginId ?? null,
          suggestedLoginId: sub?.loginId ?? `${g.name.replace(/[^a-z0-9]/gi, '').toLowerCase()}12`,
        };
      }),
      ...db.events.map((e) => {
        const sub = db.subAdmins.find((s) => s.kind === 'event' && s.targetId === e.id);
        return {
          kind: 'event' as const,
          targetId: e.id,
          name: e.name,
          hasLogin: Boolean(sub),
          loginId: sub?.loginId ?? null,
          suggestedLoginId: sub?.loginId ?? `event${e.name.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 6)}12`,
        };
      }),
    ]);
    setSelectedGateId((prev) => prev ?? db.gates[0]?.id ?? null);
  }, []);

  useEffect(() => {
    (async () => {
      const savedUrl = await getStoredItem(API_URL_KEY);
      const savedToken = await getStoredItem(TOKEN_KEY);
      const savedLanguage = await getStoredItem(LANGUAGE_KEY);
      const initialUrl = Platform.OS === 'web' ? window.location.href : await Linking.getInitialURL().catch(() => null);
      const target = initialUrl ? parseQrTarget(initialUrl) : null;
      const gateLink = target?.kind === 'gate' ? target : null;
      const defaultUrl = getDefaultApiUrl();
      if (savedUrl) {
        if (isRetiredApiUrl(savedUrl) && !isRetiredApiUrl(defaultUrl)) {
          await removeStoredItem(API_URL_KEY);
          setApiUrlState(defaultUrl);
        } else {
          setApiUrlState(savedUrl);
        }
      }
      if (savedToken) setToken(savedToken);
      if (savedLanguage === 'en' || savedLanguage === 'hi' || savedLanguage === 'mr') {
        setLanguageState(savedLanguage);
      }

      if (gateLink) {
        setPendingGateId(gateLink.id);
        setScreen('individualLogin');
      }
      setBooting(false);
    })();
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    const subscription = Linking.addEventListener('url', ({ url }) => {
      const target = parseQrTarget(url);
      if (target?.kind !== 'gate') return;
      if (role && role !== 'INDIVIDUAL') {
        toast('Open this gate as an individual to check in.');
        return;
      }
      setPendingGateId(target.id);
      setScreen(role ? 'individualHome' : 'individualLogin');
    });
    return () => subscription.remove();
  }, [role, toast]);

  const setApiUrl = useCallback(async (u: string) => {
    const clean = u.trim().replace(/\/+$/, '');
    if (!clean) {
      const fallback = getDefaultApiUrl();
      setApiUrlState(fallback);
      await removeStoredItem(API_URL_KEY);
      return;
    }
    setApiUrlState(clean);
    await setStoredItem(API_URL_KEY, clean);
  }, []);

  const setLanguage = useCallback(async (lang: AppLanguage) => {
    setLanguageState(lang);
    await setStoredItem(LANGUAGE_KEY, lang);
  }, []);

  const t = useCallback((text: string) => translate(language, text), [language]);

  const pushBrowserHistory = useCallback(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && !popGuardRef.current) {
      try {
        window.history.pushState({ idyeeNav: Date.now() }, '');
      } catch {
        // ignore sandboxed history restrictions
      }
    }
  }, []);

  const resetNavStack = useCallback((target: AppScreen, resetTab = false) => {
    historyRef.current = [];
    setCanGoBack(false);
    if (resetTab) {
      tabHistoryRef.current = [];
      mobileTabRef.current = 'Home';
      setMobileTabState('Home');
    }
    screenRef.current = target;
    setScreen(target);
  }, []);

  const go = useCallback((s: AppScreen) => {
    const current = screenRef.current;
    if (s === current) return;
    if (s === 'welcome') {
      setPendingGateId(null);
      historyRef.current = [];
      tabHistoryRef.current = [];
      setCanGoBack(false);
    } else {
      const stack = historyRef.current;
      if (stack[stack.length - 1] !== current) {
        stack.push(current);
        if (stack.length > 30) stack.shift();
      }
      setCanGoBack(stack.length > 0);
      pushBrowserHistory();
    }
    screenRef.current = s;
    setScreen(s);
  }, [pushBrowserHistory]);

  const setMobileTab = useCallback((next: MobileTab) => {
    const current = mobileTabRef.current;
    if (next === current) return;
    if (next === 'Home') {
      tabHistoryRef.current = [];
    } else {
      const tabs = tabHistoryRef.current;
      if (tabs[tabs.length - 1] !== current) {
        tabs.push(current);
        if (tabs.length > 15) tabs.shift();
      }
      pushBrowserHistory();
    }
    mobileTabRef.current = next;
    setMobileTabState(next);
  }, [pushBrowserHistory]);

  const goBack = useCallback((fallbackScreen?: AppScreen): boolean => {
    const currentScreen = screenRef.current;
    if (currentScreen === 'individualHome' && (tabHistoryRef.current.length > 0 || mobileTabRef.current !== 'Home')) {
      const prevTab = tabHistoryRef.current.pop() ?? 'Home';
      mobileTabRef.current = prevTab;
      setMobileTabState(prevTab);
      return true;
    }

    if (historyRef.current.length > 0) {
      const prev = historyRef.current.pop()!;
      setCanGoBack(historyRef.current.length > 0);
      screenRef.current = prev;
      setScreen(prev);
      return true;
    }

    const currentRole = roleRef.current;
    let target: AppScreen | null = fallbackScreen ?? null;
    if (!target) {
      if (currentRole === 'ADMIN' && currentScreen !== 'dashboard') {
        target = 'dashboard';
      } else if (
        currentScreen === 'adminRegister' ||
        currentScreen === 'adminLogin' ||
        currentScreen === 'subAdminLogin' ||
        currentScreen === 'eventAdminLogin'
      ) {
        target = 'adminChoices';
      } else if (currentScreen === 'recovery') {
        target = currentRole === 'ADMIN' ? 'dashboard' : 'adminLogin';
      } else if (currentScreen === 'adminChoices' || currentScreen === 'individualLogin') {
        target = 'welcome';
      }
    }

    if (target && target !== currentScreen) {
      screenRef.current = target;
      setScreen(target);
      return true;
    }
    return false;
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web') {
      if (typeof window === 'undefined') return;
      const handlePopState = () => {
        popGuardRef.current = true;
        goBack();
        popGuardRef.current = false;
      };
      window.addEventListener('popstate', handlePopState);
      return () => window.removeEventListener('popstate', handlePopState);
    }
    const sub = BackHandler.addEventListener('hardwareBackPress', () => goBack());
    return () => sub.remove();
  }, [goBack]);

  const openEventCardEditor = useCallback((eventId: string) => {
    setEventCardEditorRequestId(eventId);
  }, []);

  const clearEventCardEditorRequest = useCallback(() => {
    setEventCardEditorRequestId(null);
  }, []);

  const toggleQrType = useCallback(() => {
    setQrType((prev) => (prev === 'app' ? 'browser' : 'app'));
  }, []);

  const getGateQrPayload = useCallback(
    (gate: Gate, type: 'app' | 'browser') => {
      const orgId = mode === 'demo' ? 'org_demo' : gate.organizationId ?? admin?.id ?? 'org';
      return gateQrPayload(gate.id, orgId, type);
    },
    [admin?.id, mode],
  );

  const getEventQrPayload = useCallback((eventCode: string, type: 'app' | 'browser') => {
    return makeEventQr(eventCode, type);
  }, []);

  const refreshDashboard = useCallback(async () => {
    const request = ++entriesRequest.current;
    if (mode === 'demo') {
      const db = await ensureDemo();
      if (request !== entriesRequest.current) return;
      setAdmin({ ...db.admin });
      syncFromDemo(db);
      return;
    }
    const query = selectedGateId ? `?gateId=${encodeURIComponent(selectedGateId)}` : '';
    const data = await apiRequest<{
      admin: AdminOrg;
      stats: DashboardStats;
      gates: Gate[];
      events: EventItem[];
      recentEntries: EntryRecord[];
    }>(apiUrl, `/admin/dashboard${query}`, { token });
    if (request !== entriesRequest.current) return;
    setAdmin(data.admin);
    setStats(data.stats);
    setGates(data.gates);
    setEvents(data.events.map(withRequiredEventFields));
    setEntries(data.recentEntries);
    setSelectedGateId((prev) => data.gates.some((gate) => gate.id === prev) ? prev : data.gates[0]?.id ?? null);
  }, [apiUrl, ensureDemo, mode, selectedGateId, syncFromDemo, token]);

  const refreshEntries = useCallback(
    async (f?: EntryFilter) => {
      const request = ++entriesRequest.current;
      const active = f ?? filter;
      if (mode === 'demo') {
        const db = await ensureDemo();
        const list = [...db.entries]
          .reverse()
          .filter((e) => (active.gateId === 'ALL' || e.gateId === active.gateId) && matchesEntryFilter(e, active));
        if (request === entriesRequest.current) {
          setGates([...db.gates]);
          setEntries(list);
        }
        return list;
      }
      const q = new URLSearchParams();
      if (active.gateId && active.gateId !== 'ALL') q.set('gateId', active.gateId);
      if (active.search.trim()) q.set('search', active.search.trim());
      const data = await apiRequest<{ entries: EntryRecord[]; gates: Gate[] }>(apiUrl, `/entries?${q.toString()}`, { token });
      const filtered = data.entries.filter((entry) => matchesEntryFilter(entry, active));
      if (request === entriesRequest.current) {
        setGates(data.gates);
        setEntries(filtered);
      }
      return filtered;
    },
    [apiUrl, ensureDemo, filter, mode, token],
  );

  const loadEventDetail = useCallback(
    async (eventId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((e) => e.id === eventId) ?? null;
        if (ev) {
          const clone = withRequiredEventFields({
            ...ev,
            requests: [...ev.requests],
            participants: [...ev.participants],
            scans: [...ev.scans],
          });
          setSelectedEventDetail(clone);
          setSelectedEventId(ev.id);
          return clone;
        }
        return null;
      }
      const data = await apiRequest<{ event: EventItem }>(apiUrl, `/events/${eventId}`, { token });
      const event = withRequiredEventFields(data.event);
      setSelectedEventDetail(event);
      setSelectedEventId(event.id);
      return event;
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const refreshSubAdmins = useCallback(async () => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      syncFromDemo(db);
      return;
    }
    const data = await apiRequest<{ items: SubAdminListItem[] }>(apiUrl, '/subadmins', { token });
    setSubAdminItems(data.items);
  }, [apiUrl, ensureDemo, mode, syncFromDemo, token]);

  const refreshNotifications = useCallback(async () => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      setNotifications([...db.notifications]);
      return;
    }
    const path = role === 'INDIVIDUAL' ? '/individual/notifications' : '/admin/notifications';
    const data = await apiRequest<{ notifications: NotificationItem[] }>(apiUrl, path, { token });
    setNotifications(data.notifications);
  }, [apiUrl, ensureDemo, mode, role, token]);

  const adminRegister = useCallback(
    async (payload: {
      org: string;
      type: string;
      address: string;
      latitude?: number | null;
      longitude?: number | null;
      contact: string;
      mobile: string;
      email: string;
      password: string;
    }) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const organizationCode = payload.org.replace(/[^a-z]/gi, '').slice(0, 5).toUpperCase() || 'ORG';
        const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
        const userId = `IDY-${organizationCode}-${suffix}`;
        db.admin = { id: 'org_demo', userId, ...payload, plan: 'Coming Soon' };
        db.notifications.unshift({
          id: `n_${Date.now()}`,
          title: 'Registration Successful',
          body: `Your demo Admin User ID is ${userId}.`,
          createdAt: new Date().toISOString(),
        });
        await saveDemoDb(db);
        setAdmin({ ...db.admin });
        setRole('ADMIN');
        syncFromDemo(db);
        return db.admin;
      }
      const data = await apiRequest<{ token: string; admin: AdminOrg }>(apiUrl, '/auth/admin/register', {
        method: 'POST',
        body: payload,
      });
      setToken(data.token);
      await setStoredItem(TOKEN_KEY, data.token);
      setAdmin(data.admin);
      setRole('ADMIN');
      return data.admin;
    },
    [apiUrl, ensureDemo, mode, syncFromDemo],
  );

  const adminLogin = useCallback(
    async (userId: string, password: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const inputId = userId.trim().toUpperCase();
        const matchesSaved = inputId === db.admin.userId.toUpperCase() && password === db.admin.password;
        const matchesDefaultDemo = inputId === 'IDY-DEMO01' && password === 'Demo@1234';
        if (!matchesSaved && !matchesDefaultDemo) {
          throw new Error(`Invalid Admin User ID or Password (Demo: IDY-DEMO01 / Demo@1234${db.admin.userId !== 'IDY-DEMO01' ? ` or ${db.admin.userId}` : ''})`);
        }
        setAdmin({ ...db.admin });
        setRole('ADMIN');
        syncFromDemo(db);
        resetNavStack('dashboard');
        return;
      }
      const data = await apiRequest<{ token: string; admin: AdminOrg }>(apiUrl, '/auth/admin/login', {
        method: 'POST',
        body: { userId: userId.trim(), password },
      });
      setToken(data.token);
      await setStoredItem(TOKEN_KEY, data.token);
      setAdmin(data.admin);
      setRole('ADMIN');
      resetNavStack('dashboard');
    },
    [apiUrl, ensureDemo, mode, resetNavStack, syncFromDemo],
  );

  const subAdminLogin = useCallback(
    async (loginId: string, password: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const found = db.subAdmins.find(
          (x) => x.kind === 'gate' && x.loginId.toLowerCase() === loginId.trim().toLowerCase() && x.password === password,
        );
        if (!found) throw new Error('Invalid Login ID or Password (Demo: gate1demo / Gate@1234)');
        const gate = db.gates.find((g) => g.id === found.targetId);
        setSubAdmin({ id: found.id, kind: 'gate', loginId: found.loginId, targetId: found.targetId, targetName: gate?.name ?? '' });
        setRole('GATE_SUBADMIN');
        setSelectedGateId(found.targetId);
        syncFromDemo(db);
        resetNavStack('subGateDashboard');
        return;
      }
      const data = await apiRequest<{ token: string; subAdmin: SubAdminSession }>(apiUrl, '/auth/subadmin/login', {
        method: 'POST',
        body: { loginId, password },
      });
      setToken(data.token);
      await setStoredItem(TOKEN_KEY, data.token);
      setSubAdmin(data.subAdmin);
      setRole('GATE_SUBADMIN');
      setSelectedGateId(data.subAdmin.targetId);
      const gatesRes = await apiRequest<{ gates: Gate[] }>(apiUrl, '/gates', { token: data.token });
      setGates(gatesRes.gates);
      const entriesRes = await apiRequest<{ entries: EntryRecord[] }>(apiUrl, `/entries?gateId=${data.subAdmin.targetId}`, {
        token: data.token,
      });
      setEntries(entriesRes.entries);
      resetNavStack('subGateDashboard');
    },
    [apiUrl, ensureDemo, mode, resetNavStack, syncFromDemo],
  );

  const eventAdminLogin = useCallback(
    async (loginId: string, password: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const found = db.subAdmins.find(
          (x) => x.kind === 'event' && x.loginId.toLowerCase() === loginId.trim().toLowerCase() && x.password === password,
        );
        if (!found) throw new Error('Invalid Event Admin Login (Demo: eventubuntu / Event@1234)');
        const ev = db.events.find((e) => e.id === found.targetId);
        setSubAdmin({ id: found.id, kind: 'event', loginId: found.loginId, targetId: found.targetId, targetName: ev?.name ?? '' });
        setRole('EVENT_SUBADMIN');
        setSelectedEventId(found.targetId);
        if (ev) setSelectedEventDetail({ ...ev });
        resetNavStack('subEventDashboard');
        return;
      }
      const data = await apiRequest<{ token: string; subAdmin: SubAdminSession }>(apiUrl, '/auth/event-admin/login', {
        method: 'POST',
        body: { loginId, password },
      });
      setToken(data.token);
      await setStoredItem(TOKEN_KEY, data.token);
      setSubAdmin(data.subAdmin);
      setRole('EVENT_SUBADMIN');
      setSelectedEventId(data.subAdmin.targetId);
      const evRes = await apiRequest<{ event: EventItem }>(apiUrl, `/events/${data.subAdmin.targetId}`, {
        token: data.token,
      });
      setSelectedEventDetail(evRes.event);
      resetNavStack('subEventDashboard');
    },
    [apiUrl, ensureDemo, mode, resetNavStack],
  );

  const individualLogin = useCallback(
    async (name: string, mobile: string, location: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.individual = {
          ...db.individual,
          id: 'ind_demo',
          name: name.trim(),
          mobile: mobile.trim(),
          location: location.trim(),
          isVerified: true,
        };
        await saveDemoDb(db);
        setIndividual({ ...db.individual });
        setRole('INDIVIDUAL');
        syncFromDemo(db);
        resetNavStack('individualHome', true);
        return;
      }
      const data = await apiRequest<{ token: string; user: IndividualUser }>(apiUrl, '/auth/individual/login', {
        method: 'POST',
        body: { name: name.trim(), mobile: mobile.trim(), location: location.trim() },
      });
      setToken(data.token);
      await setStoredItem(TOKEN_KEY, data.token);
      setIndividual(data.user);
      setRole('INDIVIDUAL');
      resetNavStack('individualHome', true);
    },
    [apiUrl, ensureDemo, mode, resetNavStack, syncFromDemo],
  );

  const requestRecoveryOtp = useCallback(
    async (userId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        if (userId.trim().toUpperCase() !== db.admin.userId.toUpperCase()) {
          throw new Error('Admin User ID not found (Demo: IDY-DEMO01)');
        }
        return { maskedMobile: '+91****01', maskedEmail: 'de***@idyee.app', devPhoneOtp: '123456', devEmailOtp: '654321' };
      }
      return apiRequest<{ maskedMobile?: string; maskedEmail?: string; devPhoneOtp?: string; devEmailOtp?: string }>(
        apiUrl,
        '/auth/recovery/request',
        { method: 'POST', body: { userId } },
      );
    },
    [apiUrl, ensureDemo, mode],
  );

  const resetPasswordWithOtp = useCallback(
    async (userId: string, phoneOtp: string, emailOtp: string, newPassword: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.admin.password = newPassword;
        await saveDemoDb(db);
        return;
      }
      await apiRequest(apiUrl, '/auth/recovery/reset', {
        method: 'POST',
        body: { userId, phoneOtp, emailOtp, newPassword },
      });
    },
    [apiUrl, ensureDemo, mode],
  );

  const sendPhoneOtp = useCallback(
    async (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN') => {
      const target = mobile.trim().replace(/[\s\-()]/g, '').toLowerCase();
      if (mode === 'demo') {
        const key = `${purpose}:${target}`;
        const existing = demoOtpRef.current.get(key);
        if (existing && Date.now() - existing.sentAt < 30 * 1000) {
          const wait = Math.max(1, Math.ceil((existing.sentAt + 30 * 1000 - Date.now()) / 1000));
          throw new Error(`Please wait ${wait}s before requesting another OTP`);
        }
        const code = String(Math.floor(100000 + Math.random() * 900000));
        demoOtpRef.current.set(key, {
          code,
          sentAt: Date.now(),
          expiresAt: Date.now() + 5 * 60 * 1000,
        });
        return { devOtp: code, resendCooldownSeconds: 30 };
      }
      return apiRequest<{ devOtp?: string; resendCooldownSeconds?: number }>(apiUrl, '/auth/otp/send', {
        method: 'POST',
        body: { target, channel: 'PHONE', purpose },
      });
    },
    [apiUrl, mode],
  );

  const verifyPhoneOtp = useCallback(
    async (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN', code: string) => {
      const target = mobile.trim().replace(/[\s\-()]/g, '').toLowerCase();
      if (mode === 'demo') {
        const key = `${purpose}:${target}`;
        const record = demoOtpRef.current.get(key);
        if (!record || Date.now() > record.expiresAt || record.code !== code.trim()) {
          return false;
        }
        demoOtpRef.current.delete(key);
        return true;
      }
      const res = await apiRequest<{ verified: boolean }>(apiUrl, '/auth/otp/verify', {
        method: 'POST',
        body: { target, purpose, code: code.trim() },
      });
      return Boolean(res.verified);
    },
    [apiUrl, mode],
  );

  const logout = useCallback(
    async (target: AppScreen = 'welcome') => {
      entriesRequest.current++;
      setPendingGateId(null);
      setSelectedGateId(null);
      setEntries([]);
      setGates([]);
      setToken(null);
      await removeStoredItem(TOKEN_KEY);
      setSubAdmin(null);
      setRole(null);
      resetNavStack(target, true);
    },
    [resetNavStack],
  );

  const createGate = useCallback(
    async (name: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        if (db.gates.some((g) => g.name.toLowerCase() === name.trim().toLowerCase())) {
          throw new Error('This gate name is already registered. Please choose a different name.');
        }
        const gate: Gate = { id: `g_${Date.now()}`, name: name.trim(), exitEnabled: false, fields: [], customFields: [] };
        db.gates.push(gate);
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedGateId(gate.id);
        return gate;
      }
      const data = await apiRequest<{ gate: Gate }>(apiUrl, '/gates', { method: 'POST', token, body: { name } });
      await refreshDashboard();
      setSelectedGateId(data.gate.id);
      return data.gate;
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, syncFromDemo, token],
  );

  const deleteGate = useCallback(
    async (gateId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.gates = db.gates.filter((g) => g.id !== gateId);
        db.entries = db.entries.filter((e) => e.gateId !== gateId);
        db.subAdmins = db.subAdmins.filter((s) => !(s.kind === 'gate' && s.targetId === gateId));
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedGateId((prev) => (prev === gateId ? db.gates[0]?.id ?? null : prev));
        return;
      }
      await apiRequest(apiUrl, `/gates/${gateId}`, { method: 'DELETE', token });
      await refreshDashboard();
      setSelectedGateId((prev) => (prev === gateId ? null : prev));
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, syncFromDemo, token],
  );

  const deleteEvent = useCallback(
    async (eventId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.events = db.events.filter((ev) => ev.id !== eventId);
        db.subAdmins = db.subAdmins.filter((s) => !(s.kind === 'event' && s.targetId === eventId));
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedEventId((prev) => (prev === eventId ? null : prev));
        setSelectedEventDetail((prev) => (prev?.id === eventId ? null : prev));
        return;
      }
      await apiRequest(apiUrl, `/events/${eventId}`, { method: 'DELETE', token });
      await refreshDashboard();
      setSelectedEventId((prev) => (prev === eventId ? null : prev));
      setSelectedEventDetail((prev) => (prev?.id === eventId ? null : prev));
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, syncFromDemo, token],
  );

  const deleteAccount = useCallback(async () => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      if (role === 'ADMIN') {
        db.gates = [];
        db.entries = [];
        db.events = [];
        db.subAdmins = [];
        db.notifications = [];
        await saveDemoDb(db);
      } else if (role === 'INDIVIDUAL') {
        db.entries = db.entries.filter((e) => e.mobile !== db.individual.mobile);
        db.individual = { id: `ind_${Date.now()}`, name: '', mobile: '', location: '' };
        await saveDemoDb(db);
      }
      await logout('welcome');
      return;
    }
    if (role === 'ADMIN') {
      await apiRequest(apiUrl, '/admin/account', { method: 'DELETE', token });
    } else if (role === 'INDIVIDUAL') {
      await apiRequest(apiUrl, '/individual/account', { method: 'DELETE', token });
    } else {
      throw new Error('Only Admin and Individual accounts can be deleted here');
    }
    await logout('welcome');
  }, [apiUrl, ensureDemo, logout, mode, role, token]);

  const updateGateTable = useCallback(
    async (gateId: string, fields: string[], customFields: string[], exitEnabled: boolean) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const g = db.gates.find((x) => x.id === gateId);
        if (!g) throw new Error('Gate not found');
        g.fields = Array.from(new Set(fields));
        g.customFields = Array.from(new Set(customFields));
        g.exitEnabled = exitEnabled;
        await saveDemoDb(db);
        syncFromDemo(db);
        return { ...g };
      }
      const data = await apiRequest<{ gate: Gate }>(apiUrl, `/gates/${gateId}/table`, {
        method: 'PUT',
        token,
        body: { fields, customFields, exitEnabled },
      });
      entriesRequest.current++;
      setGates((prev) => prev.map((g) => (g.id === gateId ? data.gate : g)));
      return data.gate;
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const recordManualEntry = useCallback(
    async (gateId: string, name: string, mobile: string, details: Record<string, string>) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const gate = db.gates.find((g) => g.id === gateId);
        if (!gate) throw new Error('Gate not found');
        const entry = makeEntryNow(gate, name, mobile, details);
        db.entries.push(entry);
        await saveDemoDb(db);
        syncFromDemo(db);
        return entry;
      }
      const data = await apiRequest<{ entry: EntryRecord }>(apiUrl, '/entries', {
        method: 'POST',
        token,
        body: { gateId, name, mobile, details },
      });
      await refreshEntries();
      if (role === 'ADMIN') await refreshDashboard();
      return data.entry;
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, refreshEntries, role, syncFromDemo, token],
  );

  const recordEntryExit = useCallback(
    async (entryId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const e = db.entries.find((x) => x.id === entryId);
        if (e && !e.exitTime) {
          e.exitTime = timeNowLabel();
          await saveDemoDb(db);
          syncFromDemo(db);
        }
        return;
      }
      await apiRequest(apiUrl, `/entries/${entryId}/exit`, { method: 'POST', token });
      await refreshEntries();
      if (role === 'ADMIN') await refreshDashboard();
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, refreshEntries, role, syncFromDemo, token],
  );

  const saveSubAdminLogin = useCallback(
    async (kind: 'gate' | 'event', targetId: string, loginId: string, password: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const existing = db.subAdmins.find((s) => s.kind === kind && s.targetId === targetId);
        if (existing) {
          existing.loginId = loginId.trim();
          existing.password = password;
        } else {
          db.subAdmins.push({ id: `sa_${Date.now()}`, kind, targetId, loginId: loginId.trim(), password });
        }
        await saveDemoDb(db);
        syncFromDemo(db);
        return;
      }
      await apiRequest(apiUrl, '/subadmins', {
        method: 'PUT',
        token,
        body: { kind, targetId, loginId, password },
      });
      await refreshSubAdmins();
    },
    [apiUrl, ensureDemo, mode, refreshSubAdmins, syncFromDemo, token],
  );

  const createEvent = useCallback(
    async (payload: { name: string; startDate: string; endDate: string; startTime: string; endTime: string }) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const code = `${payload.name.replace(/[^a-z0-9]/gi, '').slice(0, 7).toUpperCase() || 'EVENT'}${Math.floor(Math.random() * 90 + 10)}`;
        const ev = {
          id: `ev_${Date.now()}`,
          ...payload,
          eventCode: code,
          fields: withRequiredEventCardFields(),
          requests: [] as EventItem['requests'] & [],
          participants: [] as EventItem['participants'] & [],
          scans: [] as EventItem['scans'] & [],
        };
        db.events.unshift({ ...ev, requests: [], participants: [], scans: [] });
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedEventId(ev.id);
        setSelectedEventDetail({ ...ev, requests: [], participants: [], scans: [] });
        return ev;
      }
      const data = await apiRequest<{ event: EventItem }>(apiUrl, '/events', {
        method: 'POST',
        token,
        body: payload,
      });
      await refreshDashboard();
      const event = withRequiredEventFields(data.event);
      setSelectedEventId(event.id);
      setSelectedEventDetail(event);
      return event;
    },
    [apiUrl, ensureDemo, mode, refreshDashboard, syncFromDemo, token],
  );

  const saveEventFields = useCallback(
    async (eventId: string, fields: string[]) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((x) => x.id === eventId);
        if (!ev) throw new Error('Event not found');
        ev.fields = withRequiredEventCardFields(fields);
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedEventDetail({ ...ev });
        return;
      }
      await apiRequest(apiUrl, `/events/${eventId}/fields`, {
        method: 'PUT',
        token,
        body: { fields: withRequiredEventCardFields(fields) },
      });
      await loadEventDetail(eventId);
    },
    [apiUrl, ensureDemo, loadEventDetail, mode, syncFromDemo, token],
  );

  const updateEventSchedule = useCallback(
    async (
      eventId: string,
      payload: { startDate: string; endDate: string; startTime: string; endTime: string },
    ) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((x) => x.id === eventId);
        if (!ev) throw new Error('Event not found');
        ev.startDate = payload.startDate;
        ev.endDate = payload.endDate;
        ev.startTime = payload.startTime;
        ev.endTime = payload.endTime;
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedEventDetail({ ...ev, requests: [...ev.requests], participants: [...ev.participants], scans: [...ev.scans] });
        return;
      }
      const data = await apiRequest<{ event: EventItem }>(apiUrl, `/events/${eventId}/schedule`, {
        method: 'PUT',
        token,
        body: payload,
      });
      const event = withRequiredEventFields(data.event);
      setSelectedEventDetail(event);
      setEvents((prev) => prev.map((current) => (current.id === eventId ? { ...current, ...event } : current)));
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const decideEventRequest = useCallback(
    async (eventId: string, requestId: string, approve: boolean) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((x) => x.id === eventId);
        const req = ev?.requests.find((r) => r.id === requestId);
        if (!ev || !req) return;
        req.status = approve ? 'APPROVED' : 'REJECTED';
        if (approve && !ev.participants.some((p) => p.mobile === req.mobile)) {
          ev.participants.push({
            id: `p_${Date.now()}`,
            eventId: ev.id,
            mobile: req.mobile,
            data: req.data,
            approvedAt: new Date().toISOString(),
          });
        }
        if (approve) {
          const reqData = (req.data ?? {}) as Record<string, string>;
          const participantName = reqData['Full Name'] || reqData.Name || req.mobile;
          db.notifications.unshift({
            id: `n_${Date.now()}`,
            title: 'Event registration approved',
            body: `${participantName} is approved for ${ev.name}.`,
            createdAt: new Date().toISOString(),
          });
        }
        await saveDemoDb(db);
        syncFromDemo(db);
        setSelectedEventDetail({ ...ev, requests: [...ev.requests], participants: [...ev.participants], scans: [...ev.scans] });
        return;
      }
      await apiRequest(apiUrl, `/events/${eventId}/requests/${requestId}/decide`, {
        method: 'POST',
        token,
        body: { approve },
      });
      await loadEventDetail(eventId);
    },
    [apiUrl, ensureDemo, loadEventDetail, mode, syncFromDemo, token],
  );

  const updateAdminProfile = useCallback(
    async (payload: Omit<AdminOrg, 'id' | 'userId' | 'plan'>) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.admin = { ...db.admin, ...payload };
        await saveDemoDb(db);
        setAdmin({ ...db.admin });
        return;
      }
      const data = await apiRequest<{ admin: AdminOrg }>(apiUrl, '/admin/profile', {
        method: 'PUT',
        token,
        body: payload,
      });
      setAdmin(data.admin);
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const sendEventAnnouncement = useCallback(
    async (eventId: string, title: string, body: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((x) => x.id === eventId);
        if (!ev) throw new Error('Event not found');
        if (ev.participants.length > 0) {
          db.notifications.unshift({
            id: `n_${Date.now()}`,
            title: `${ev.name}: ${title}`,
            body,
            createdAt: new Date().toISOString(),
          });
          await saveDemoDb(db);
          syncFromDemo(db);
        }
        return { notifiedCount: ev.participants.length };
      }
      return apiRequest<{ notifiedCount: number }>(
        apiUrl,
        `/events/${encodeURIComponent(eventId)}/announcement`,
        {
          method: 'POST',
          token,
          body: { title, body },
        },
      );
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const exportReportCsv = useCallback(
    async (from: string, to: string, gateId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const filtered = db.entries.filter(
          (e) => e.entryDate >= from && e.entryDate <= to && (gateId === 'ALL' || e.gateId === gateId),
        );
        return buildDemoCsv(filtered);
      }
      const q = new URLSearchParams({ from, to, gateId });
      return apiRequest<string>(apiUrl, `/admin/reports/export?${q.toString()}`, { token });
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const refreshIndividualActivity = useCallback(
    async (scope: 'all' | 'today' = 'all') => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const list = [...db.entries]
          .reverse()
          .filter((e) => e.mobile === individual?.mobile && (scope === 'all' || e.entryDate === todayIso()))
          .map((e) => ({ ...e, gate: { exitEnabled: db.gates.find((g) => g.id === e.gateId)?.exitEnabled ?? false } }));
        return list;
      }
      const data = await apiRequest<{ entries: EntryRecord[] }>(apiUrl, `/individual/activity?scope=${scope}`, { token });
      return data.entries;
    },
    [apiUrl, ensureDemo, individual?.mobile, mode, token],
  );

  const loadGateCheckIn = useCallback(async (gateId: string) => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      const gate = db.gates.find((g) => g.id === gateId);
      if (!gate) throw new Error('Gate QR not found on this device. Use Live API for check-ins across devices.');
      const openEntry = gate.exitEnabled
        ? [...db.entries].reverse().find((e) =>
            e.mobile === individual?.mobile && e.gateId === gateId && e.entryDate === todayIso() && !e.exitTime,
          ) ?? null
        : null;
      return { gate, openEntry };
    }
    return apiRequest<{ gate: Gate; openEntry: EntryRecord | null }>(
      apiUrl, `/individual/gates/${encodeURIComponent(gateId)}`, { token },
    );
  }, [apiUrl, ensureDemo, individual?.mobile, mode, token]);

  const loadAvailableGatesForScanner = useCallback(async () => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      return [...db.gates];
    }
    const data = await apiRequest<{ gates: Gate[] }>(apiUrl, '/individual/available-gates', { token });
    return data.gates;
  }, [apiUrl, ensureDemo, mode, token]);

  const loadAvailableEventsForScanner = useCallback(async () => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      return [...db.events];
    }
    const data = await apiRequest<{ events: EventItem[] }>(apiUrl, '/individual/available-events', { token });
    return data.events;
  }, [apiUrl, ensureDemo, mode, token]);

  const loadIndividualPasses = useCallback(async (): Promise<IndividualPassSummary> => {
    if (mode === 'demo') {
      const db = await ensureDemo();
      const approvedPasses = db.events.flatMap((ev) =>
        ev.participants
          .filter((p) => p.mobile === db.individual.mobile)
          .map((p) => ({
            id: p.id,
            mobile: p.mobile,
            data: p.data,
            event: { id: ev.id, name: ev.name, eventCode: ev.eventCode, startDate: ev.startDate, endDate: ev.endDate },
          })),
      );
      const requests = db.events.flatMap((ev) =>
        ev.requests
          .filter((r) => r.mobile === db.individual.mobile && r.status === 'PENDING')
          .map((r) => ({
            id: r.id,
            status: r.status,
            event: { id: ev.id, name: ev.name, eventCode: ev.eventCode, startDate: ev.startDate, endDate: ev.endDate },
          })),
      );
      return { approvedPasses, requests };
    }
    return apiRequest<IndividualPassSummary>(apiUrl, '/individual/passes', { token });
  }, [apiUrl, ensureDemo, mode, token]);

  const updateIndividualProfile = useCallback(
    async (name: string, mobile: string, location: string, reasonToEnter: string, roomNumber: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.individual = {
          ...db.individual,
          name: name.trim(),
          mobile: mobile.trim(),
          location: location.trim(),
          reasonToEnter: reasonToEnter.trim(),
          roomNumber: roomNumber.trim(),
        };
        await saveDemoDb(db);
        setIndividual({ ...db.individual });
        return;
      }
      const data = await apiRequest<{ user: IndividualUser }>(apiUrl, '/individual/profile', {
        method: 'PUT',
        token,
        body: { name, mobile, location, reasonToEnter, roomNumber },
      });
      setIndividual(data.user);
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const saveIndividualEntryDefaults = useCallback(
    async (reasonToEnter: string, roomNumber: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        db.individual = {
          ...db.individual,
          reasonToEnter: reasonToEnter.trim(),
          roomNumber: roomNumber.trim(),
        };
        await saveDemoDb(db);
        setIndividual({ ...db.individual });
        return;
      }
      const data = await apiRequest<{ user: IndividualUser }>(apiUrl, '/individual/profile', {
        method: 'PUT',
        token,
        body: { reasonToEnter, roomNumber },
      });
      setIndividual(data.user);
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const scanGateQr = useCallback(
    async (form: Gate, details: Record<string, string>): Promise<GateScanResult> => {
      if (mode === 'demo') {
        if (!individual) throw new Error('Sign in to check in');
        const { gate, openEntry } = await loadGateCheckIn(form.id);
        if (openEntry) return { action: 'EXIT_CONFIRMATION_REQUIRED', entry: openEntry, gate };
        if (form.fields.length !== gate.fields.length || gate.fields.some((f) => !form.fields.includes(f))) {
          return { action: 'FORM_UPDATED', gate };
        }
        const db = await ensureDemo();
        const entry = makeEntryNow(gate, individual.name, individual.mobile, details);
        db.entries.push(entry);
        await saveDemoDb(db);
        syncFromDemo(db);
        return { action: 'ENTRY_RECORDED', entry, gate };
      }
      return apiRequest<GateScanResult>(apiUrl, '/individual/scan-gate', {
        method: 'POST', token, body: { gateId: form.id, formFields: form.fields, details },
      });
    },
    [apiUrl, ensureDemo, individual, loadGateCheckIn, mode, syncFromDemo, token],
  );

  const confirmIndividualExit = useCallback(
    async (entryId: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const e = db.entries.find((x) => x.id === entryId);
        if (e) {
          e.exitTime = timeNowLabel();
          await saveDemoDb(db);
          syncFromDemo(db);
        }
        return;
      }
      await apiRequest(apiUrl, `/individual/entries/${entryId}/exit`, { method: 'POST', token });
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const lookupEventByCode = useCallback(
    async (eventCode: string) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((e) => e.eventCode.toUpperCase() === eventCode.trim().toUpperCase());
        if (!ev) throw new Error('Event ID not found (Demo: UBUNTU26)');
        return withRequiredEventFields(ev);
      }
      const data = await apiRequest<{ event: EventItem }>(
        apiUrl,
        `/individual/events/${encodeURIComponent(eventCode.trim().toUpperCase())}`,
        { token },
      );
      return withRequiredEventFields(data.event);
    },
    [apiUrl, ensureDemo, mode, token],
  );

  const sendEventRequest = useCallback(
    async (eventId: string, data: Record<string, string>) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((e) => e.id === eventId);
        if (!ev) throw new Error('Event not found');
        if (ev.fields.some((f) => !String(data[f] ?? '').trim())) {
          throw new Error('Complete all fields');
        }
        ev.requests.unshift({
          id: `req_${Date.now()}`,
          eventId: ev.id,
          mobile: db.individual.mobile,
          data,
          status: 'PENDING',
          createdAt: new Date().toISOString(),
        });
        await saveDemoDb(db);
        syncFromDemo(db);
        return;
      }
      await apiRequest(apiUrl, `/individual/events/${eventId}/requests`, {
        method: 'POST',
        token,
        body: { data },
      });
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const scanEventQr = useCallback(
    async (params: { eventId?: string; eventCode?: string }) => {
      if (mode === 'demo') {
        const db = await ensureDemo();
        const ev = db.events.find((e) =>
          params.eventId ? e.id === params.eventId : e.eventCode.toUpperCase() === (params.eventCode ?? '').toUpperCase(),
        );
        if (!ev) throw new Error('Event not found');
        const p = ev.participants.find((x) => x.mobile === db.individual.mobile);
        if (!p) {
          return {
            verified: false,
            eventName: ev.name,
            message: 'No approved participant record found. Entry verification failed.',
          };
        }
        ev.scans.unshift({
          id: `sc_${Date.now()}`,
          eventId: ev.id,
          mobile: db.individual.mobile,
          name: db.individual.name,
          scanDate: todayIso(),
          scanTime: timeNowLabel(),
        });
        await saveDemoDb(db);
        syncFromDemo(db);
        return {
          verified: true,
          eventName: ev.name,
          participantName: p.data['Full Name'] || db.individual.name,
          message: 'Entry allowed. This ID remains valid for repeated entry during the event period.',
        };
      }
      try {
        const res = await apiRequest<{
          verified: boolean;
          participantName: string;
          event: { name: string };
          message: string;
        }>(apiUrl, '/individual/scan-event', { method: 'POST', token, body: params });
        return {
          verified: res.verified,
          participantName: res.participantName,
          eventName: res.event.name,
          message: res.message,
        };
      } catch (err) {
        if (err instanceof ApiError && err.status === 403) {
          const details = err.details as { message?: unknown; event?: { name?: unknown } } | undefined;
          if (typeof details?.message === 'string' && details.message.includes('No approved participant record')) {
            return {
              verified: false,
              eventName: typeof details.event?.name === 'string' ? details.event.name : undefined,
              message: details.message,
            };
          }
        }
        throw err;
      }
    },
    [apiUrl, ensureDemo, mode, syncFromDemo, token],
  );

  const submitSupportIssue = useCallback(
    async (category: string, message: string, contact: string) => {
      if (mode === 'demo') return;
      await apiRequest(apiUrl, '/support/issues', { method: 'POST', token, body: { category, message, contact } });
    },
    [apiUrl, mode, token],
  );

  return (
    <AppContext.Provider
      value={{
        booting,
        mode,
        apiUrl,
        setApiUrl,
        screen,
        go,
        goBack,
        canGoBack,
        eventCardEditorRequestId,
        openEventCardEditor,
        clearEventCardEditorRequest,
        mobileTab,
        setMobileTab,
        role,
        token,
        admin,
        subAdmin,
        individual,
        gates,
        entries,
        events,
        stats,
        notifications,
        subAdminItems,
        selectedGateId,
        setSelectedGateId,
        selectedEventId,
        setSelectedEventId,
        selectedEventDetail,
        qrType,
        toggleQrType,
        filter,
        setFilter,
        toast,
        toastMessage,
        getGateQrPayload,
        getEventQrPayload,
        adminRegister,
        adminLogin,
        subAdminLogin,
        eventAdminLogin,
        individualLogin,
        requestRecoveryOtp,
        resetPasswordWithOtp,
        sendPhoneOtp,
        verifyPhoneOtp,
        logout,
        refreshDashboard,
        refreshEntries,
        loadEventDetail,
        refreshSubAdmins,
        refreshNotifications,
        refreshIndividualActivity,
        pendingGateId,
        setPendingGateId,
        loadGateCheckIn,
        loadAvailableGatesForScanner,
        loadAvailableEventsForScanner,
        loadIndividualPasses,
        createGate,
        deleteGate,
        updateGateTable,
        recordManualEntry,
        recordEntryExit,
        saveSubAdminLogin,
        createEvent,
        deleteEvent,
        saveEventFields,
        updateEventSchedule,
        decideEventRequest,
        updateAdminProfile,
        deleteAccount,
        sendEventAnnouncement,
        exportReportCsv,
        updateIndividualProfile,
        saveIndividualEntryDefaults,
        scanGateQr,
        confirmIndividualExit,
        lookupEventByCode,
        sendEventRequest,
        scanEventQr,
        submitSupportIssue,
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
