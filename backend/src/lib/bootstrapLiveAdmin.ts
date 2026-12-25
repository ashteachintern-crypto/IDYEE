import { randomInt } from 'node:crypto';
import { hashSecret } from './auth';
import { prisma } from './prisma';

const LIVE_ADMIN_USER_ID = 'IDY-DEMO01';
const LIVE_EVENT_LOGIN_ID = 'eventubuntu';

export async function bootstrapLiveAdmin(): Promise<void> {
  const adminPassword = process.env.IDYEE_DEMO_ADMIN_PASSWORD;
  if (!adminPassword || adminPassword.length < 8) {
    throw new Error('IDYEE_DEMO_ADMIN_PASSWORD must be configured for production admin bootstrap');
  }

  const adminPasswordHash = await hashSecret(adminPassword);
  const matches = await prisma.organization.updateMany({
    where: { userId: { equals: LIVE_ADMIN_USER_ID, mode: 'insensitive' } },
    data: { passwordHash: adminPasswordHash },
  });

  let organization = await prisma.organization.findFirst({
    where: { userId: { equals: LIVE_ADMIN_USER_ID, mode: 'insensitive' } },
  });

  if (!organization) {
    for (let attempt = 0; attempt < 10; attempt += 1) {
      const suffix = randomInt(1_000_000_000, 9_999_999_999).toString();
      const email = `live-admin-${suffix}@idyee.app`;
      const mobile = `+91${suffix}`;
      const conflict = await prisma.organization.findFirst({
        where: { OR: [{ email }, { mobile }] },
        select: { id: true },
      });
      if (conflict) continue;
      organization = await prisma.organization.create({
        data: {
          userId: LIVE_ADMIN_USER_ID,
          org: 'IDYEE',
          type: 'Organization',
          contact: 'IDYEE Admin',
          mobile,
          email,
          passwordHash: adminPasswordHash,
          gates: { create: { name: 'Gate 1', exitEnabled: true, fields: [], customFields: [] } },
        },
      });
      break;
    }
  }

  if (!organization) {
    throw new Error('Could not provision live admin account: unique contact values unavailable');
  }

  const eventPassword = process.env.IDYEE_DEMO_EVENT_PASSWORD || 'Event@1234';
  if (eventPassword.length < 8) {
    throw new Error('IDYEE_DEMO_EVENT_PASSWORD must be at least 8 characters');
  }
  const eventPasswordHash = await hashSecret(eventPassword);
  const today = new Date().toISOString().slice(0, 10);
  const event = await prisma.event.upsert({
    where: { eventCode: 'UBUNTU26' },
    update: {
      organizationId: organization.id,
      name: 'Ubuntu Fest',
      startDate: today,
      endDate: today,
      startTime: '09:00',
      endTime: '18:00',
      fields: ['Name', 'Number', 'Email', 'College name', 'Department', 'Roll No.'],
    },
    create: {
      organizationId: organization.id,
      name: 'Ubuntu Fest',
      eventCode: 'UBUNTU26',
      startDate: today,
      endDate: today,
      startTime: '09:00',
      endTime: '18:00',
      fields: ['Name', 'Number', 'Email', 'College name', 'Department', 'Roll No.'],
    },
  });

  await prisma.subAdmin.upsert({
    where: { loginId: LIVE_EVENT_LOGIN_ID },
    update: {
      organizationId: organization.id,
      kind: 'EVENT',
      passwordHash: eventPasswordHash,
      targetGateId: null,
      targetEventId: event.id,
      isActive: true,
    },
    create: {
      organizationId: organization.id,
      kind: 'EVENT',
      loginId: LIVE_EVENT_LOGIN_ID,
      passwordHash: eventPasswordHash,
      targetEventId: event.id,
      isActive: true,
    },
  });

  console.log(`Ensured live admin account ${LIVE_ADMIN_USER_ID}`);
  console.log(`Ensured live Event Admin account ${LIVE_EVENT_LOGIN_ID}`);
}
