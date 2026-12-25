export const colors = {
  navy: '#0a2540',
  ink: '#0f1f33',
  purple: '#0b3d70',
  purpleDark: '#072748',
  purpleMid: '#124f8c',
  purpleLight: '#2c6fb0',
  lavender: '#e8f1fb',
  lavenderSoft: '#f3f7fc',
  lavenderBorder: '#d2e3f6',
  emerald: '#10b981',
  emeraldSoft: '#e5fbf2',
  emeraldInk: '#07875d',
  amber: '#f59e0b',
  amberSoft: '#fff5df',
  amberInk: '#b77400',
  rose: '#db6688',
  roseSoft: '#fff0f4',
  bg: '#f2f6fb',
  surface: '#ffffff',
  white: '#ffffff',
  muted: '#5b6f84',
  subtle: '#7b8fa6',
  line: '#e1eaf4',
  inputBorder: '#d5e1ee',
  dangerBg: '#fff1f1',
  dangerText: '#c04444',
  dangerBorder: '#f3dada',
};

export const FIXED_TABLE_COLUMNS = [
  'Name',
  'Number',
  'Location',
  'Reason to Enter',
  'Room Number / House Number',
  'Date',
  'Time',
] as const;

export const OPTIONAL_GATE_FIELDS = [
  'Biometric',
  'Face Photo',
  'Signature',
  'Vehicle Number',
  'Vehicle Photo',
] as const;

export type OptionalGateField = (typeof OPTIONAL_GATE_FIELDS)[number];

export const ORG_TYPES = [
  'Residential Society',
  'Office/commercial',
  'College/institute',
  'Library',
  'Other',
] as const;

export const REQUIRED_EVENT_ID_CARD_FIELDS = ['Name', 'Number', 'Email', 'College name'] as const;
export const REASON_TO_ENTER_OPTIONS = ['Inquiry', 'Personal', 'Parcel'] as const;

export const radius = {
  sm: 12,
  md: 14,
  lg: 18,
  xl: 24,
  xxl: 28,
  pill: 999,
};

export const cardShadow = {
  shadowColor: '#0b2c52',
  shadowOffset: { width: 0, height: 8 },
  shadowOpacity: 0.08,
  shadowRadius: 18,
  elevation: 3,
} as const;

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function timeNowLabel(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function csvCell(value: unknown): string {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`;
  return `"${str.replace(/"/g, '""')}"`;
}
