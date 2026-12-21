import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCsv,
  buildEventQrPayload,
  buildGateQrPayload,
  csvCell,
  generateAdminUserId,
  generateEventCode,
  generateOtpCode,
  generateSubAdminLoginId,
} from '../src/lib/format';
import { hashSecret, signToken, verifySecret, verifyToken } from '../src/lib/auth';

test('ID generators produce expected formats', () => {
  assert.match(generateAdminUserId(), /^IDY-[A-Z0-9]{6}$/);
  assert.match(generateEventCode('Ubuntu Fest 2026'), /^UBUNTUF\d{2}$/);
  assert.match(generateSubAdminLoginId('GATE', 'Main Gate 1'), /^maingate1[0-9A-F]{4}$/);
  assert.match(generateSubAdminLoginId('EVENT', 'Ubuntu'), /^eventubuntu[0-9A-F]{4}$/);
  assert.match(generateOtpCode(), /^\d{6}$/);
});

test('CSV escaping neutralizes formula injection and quotes', () => {
  assert.equal(csvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(csvCell('+919876543210'), `"'+919876543210"`);
  assert.equal(csvCell('@cmd'), `"'@cmd"`);
  assert.equal(csvCell('He said "hi"'), `"He said ""hi"""`);
  const csv = buildCsv(['Name', 'Note'], [['Rahul', '=1+1']]);
  assert.equal(csv, `"Name","Note"\n"Rahul","'=1+1"`);
});

test('QR payloads switch cleanly between app deep link and browser URL', () => {
  assert.equal(buildGateQrPayload('g 1', 'o1', 'app'), 'idyee://gate/g%201?org=o1');
  assert.equal(buildGateQrPayload('g 1', 'o1', 'browser'), 'https://idyee.app/scan/gate/g%201?org=o1');
  assert.equal(buildEventQrPayload('UBUNTU26', 'app'), 'idyee://event/UBUNTU26');
  assert.equal(buildEventQrPayload('UBUNTU26', 'browser'), 'https://idyee.app/scan/event/UBUNTU26');
});

test('Password hashing and JWT round-trip work', async () => {
  const hash = await hashSecret('Secret@123');
  assert.notEqual(hash, 'Secret@123');
  assert.equal(await verifySecret('Secret@123', hash), true);
  assert.equal(await verifySecret('wrong', hash), false);

  const token = signToken({ sub: 'org_1', role: 'ADMIN', orgId: 'org_1', displayName: 'Admin' });
  const payload = verifyToken(token);
  assert.equal(payload.sub, 'org_1');
  assert.equal(payload.role, 'ADMIN');
  assert.equal(payload.orgId, 'org_1');
});
