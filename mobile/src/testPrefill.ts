export const TEST_PREFILL_ENABLED = process.env.EXPO_PUBLIC_TEST_PREFILL !== 'false';

export const TEST_DEMO_CREDENTIALS = {
  adminId: 'IDY-DEMO01',
  adminPassword: 'Demo@1234',
  gateLoginId: 'gate1demo',
  gatePassword: 'Gate@1234',
  eventLoginId: 'eventubuntu',
  eventPassword: 'Event@1234',
};

export const TEST_INDIVIDUAL = {
  name: 'Rahul Sharma',
  mobile: '9876543210',
  location: 'Goregaon East',
};

export const TEST_ENTRY = {
  name: 'Test Visitor',
  mobile: '9876543211',
  location: 'Goregaon East',
  reason: 'Delivery',
  room: 'A-204',
  vehicleNumber: 'MH-02-AB-1234',
};

export const TEST_EVENT_CODE = 'UBUNTU26';

export function testPasswordForLoginId(loginId: string): string {
  const normalized = loginId.toLowerCase();
  if (normalized === TEST_DEMO_CREDENTIALS.gateLoginId) return TEST_DEMO_CREDENTIALS.gatePassword;
  if (normalized === 'gate2demo') return 'Gate2@1234';
  if (normalized === TEST_DEMO_CREDENTIALS.eventLoginId) return TEST_DEMO_CREDENTIALS.eventPassword;
  if (normalized === 'eventtech') return 'Tech@1234';
  if (normalized === 'eventalumni') return 'Alumni@1234';
  return 'Test@1234';
}
