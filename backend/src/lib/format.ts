import crypto from 'crypto';

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function formatTimeNow(): string {
  return new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateAdminUserId(organizationName: string): string {
  const organizationCode = organizationName.replace(/[^a-z]/gi, '').slice(0, 5).toUpperCase() || 'ORG';
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[bytes[i] % chars.length];
  }
  return `IDY-${organizationCode}-${suffix}`;
}

export function generateEventCode(name: string): string {
  const prefix = name.replace(/[^a-z0-9]/gi, '').slice(0, 7).toUpperCase() || 'EVENT';
  const num = crypto.randomInt(10, 100);
  return `${prefix}${num}`;
}

export function generateSubAdminLoginId(kind: 'GATE' | 'EVENT', name: string): string {
  const base = name.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 10) || (kind === 'GATE' ? 'gate' : 'event');
  const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
  return kind === 'GATE' ? `${base}${suffix}` : `event${base}${suffix}`;
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 1000000));
}

export function csvCell(value: unknown): string {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection (=, +, -, @, tab, CR)
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function buildCsv(headers: string[], rows: unknown[][]): string {
  return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

export function buildGateQrPayload(gateId: string, orgId: string, type: 'app' | 'browser'): string {
  if (type === 'browser') {
    return `https://idyee.app/scan/gate/${encodeURIComponent(gateId)}?org=${encodeURIComponent(orgId)}`;
  }
  return `idyee://gate/${encodeURIComponent(gateId)}?org=${encodeURIComponent(orgId)}`;
}

export function buildEventQrPayload(eventCode: string, type: 'app' | 'browser'): string {
  if (type === 'browser') {
    return `https://idyee.app/scan/event/${encodeURIComponent(eventCode)}`;
  }
  return `idyee://event/${encodeURIComponent(eventCode)}`;
}
