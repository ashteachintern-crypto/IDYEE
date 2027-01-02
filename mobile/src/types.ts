export type UserRole = 'ADMIN' | 'GATE_SUBADMIN' | 'EVENT_SUBADMIN' | 'INDIVIDUAL';

export type AppMode = 'live' | 'demo';

export type AppScreen =
  | 'welcome'
  | 'adminChoices'
  | 'adminRegister'
  | 'adminLogin'
  | 'subAdminLogin'
  | 'eventAdminLogin'
  | 'recovery'
  | 'individualLogin'
  | 'dashboard'
  | 'entries'
  | 'eventManage'
  | 'eventRequests'
  | 'subAdmins'
  | 'report'
  | 'profile'
  | 'subscription'
  | 'help'
  | 'notifications'
  | 'subGateDashboard'
  | 'subEventDashboard'
  | 'individualHome';

export type MobileTab = 'Home' | 'Activity' | 'Profile' | 'More';

export interface AdminOrg {
  id: string;
  userId: string;
  org: string;
  type: string;
  address: string;
  latitude?: number | null;
  longitude?: number | null;
  contact: string;
  mobile: string;
  email: string;
  plan?: string;
}

export interface Gate {
  id: string;
  name: string;
  exitEnabled: boolean;
  fields: string[];
  customFields: string[];
  organizationId?: string;
  organization?: { id: string; org: string };
  subAdmin?: { id: string; loginId: string; isActive: boolean } | null;
}

export interface EntryRecord {
  id: string;
  gateId: string;
  gateName: string;
  gate?: { exitEnabled: boolean };
  name: string;
  mobile: string;
  entryDate: string;
  entryTime: string;
  exitTime: string | null;
  details: Record<string, string>;
}

export interface IndividualUser {
  id: string;
  name: string;
  mobile: string;
  location: string;
  reasonToEnter?: string;
  roomNumber?: string;
  isVerified?: boolean;
}

export interface SubAdminSession {
  id: string;
  kind: 'gate' | 'event';
  loginId: string;
  targetId: string;
  targetName: string;
}

export interface SubAdminListItem {
  kind: 'gate' | 'event';
  targetId: string;
  name: string;
  hasLogin: boolean;
  loginId: string | null;
  suggestedLoginId: string;
}

export interface EventRequest {
  id: string;
  eventId: string;
  mobile: string;
  data: Record<string, string>;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt?: string;
}

export interface EventParticipant {
  id: string;
  eventId: string;
  mobile: string;
  data: Record<string, string>;
  approvedAt?: string;
}

export interface EventScan {
  id: string;
  eventId: string;
  mobile: string;
  name: string;
  scanDate: string;
  scanTime: string;
}

export interface EventItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
  eventCode: string;
  fields: string[];
  requests?: EventRequest[];
  participants?: EventParticipant[];
  scans?: EventScan[];
  _count?: {
    requests: number;
    participants: number;
    scans: number;
  };
  organization?: { org: string };
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
}

export interface DashboardStats {
  totalEntries: number;
  todayEntries: number;
  activeVisits: number;
  eventsCount: number;
}

export interface IndividualPassSummary {
  approvedPasses: Array<{
    id: string;
    mobile: string;
    data: Record<string, string>;
    event: { id: string; name: string; eventCode: string; startDate: string; endDate: string };
  }>;
  requests: Array<{
    id: string;
    status: string;
    event: { id: string; name: string; eventCode: string; startDate: string; endDate: string };
  }>;
}
