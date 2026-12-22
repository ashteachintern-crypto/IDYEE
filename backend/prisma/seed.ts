import 'dotenv/config';
import { PrismaClient, SubAdminKind, EventRequestStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

async function main() {
  const passwordHash = await bcrypt.hash('Demo@1234', 10);
  const guardPassHash = await bcrypt.hash('Gate@1234', 10);
  const eventPassHash = await bcrypt.hash('Event@1234', 10);

  const org = await prisma.organization.upsert({
    where: { userId: 'IDY-DEMO01' },
    update: {},
    create: {
      userId: 'IDY-DEMO01',
      org: 'Sunshine Heights Campus',
      type: 'College',
      address: 'Goregaon East, Mumbai, Maharashtra',
      latitude: 19.1663,
      longitude: 72.8526,
      contact: 'Admin',
      mobile: '+919800000001',
      email: 'demo@idyee.app',
      passwordHash,
      plan: 'Coming Soon',
    },
  });

  const gate1 = await prisma.gate.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Gate 1' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Gate 1',
      exitEnabled: true,
      fields: ['Vehicle Number'],
      customFields: [],
    },
  });

  const gate2 = await prisma.gate.upsert({
    where: { organizationId_name: { organizationId: org.id, name: 'Gate 2' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Gate 2',
      exitEnabled: false,
      fields: [],
      customFields: [],
    },
  });

  const rahul = await prisma.individualUser.upsert({
    where: { mobile: '9876543210' },
    update: {},
    create: {
      name: 'Rahul Sharma',
      mobile: '9876543210',
      location: 'Goregaon East',
      isVerified: true,
    },
  });

  const amit = await prisma.individualUser.upsert({
    where: { mobile: '8765432109' },
    update: {},
    create: {
      name: 'Amit Kumar',
      mobile: '8765432109',
      location: 'Malad West',
      isVerified: true,
    },
  });

  const existingEntries = await prisma.entry.count({ where: { organizationId: org.id } });
  if (existingEntries === 0) {
    await prisma.entry.createMany({
      data: [
        {
          organizationId: org.id,
          gateId: gate1.id,
          gateName: gate1.name,
          individualUserId: rahul.id,
          name: 'Rahul Sharma',
          mobile: '9876543210',
          entryDate: todayIso(),
          entryTime: '10:30 AM',
          exitTime: '11:20 AM',
          exitedAt: new Date(),
          details: {
            Location: 'Goregaon East',
            'Reason to Enter': 'Delivery',
            'Room Number / House Number': 'A-204',
            'Vehicle Number': 'MH-02-AB-1234',
          },
        },
        {
          organizationId: org.id,
          gateId: gate2.id,
          gateName: gate2.name,
          individualUserId: amit.id,
          name: 'Amit Kumar',
          mobile: '8765432109',
          entryDate: todayIso(),
          entryTime: '09:45 AM',
          exitTime: null,
          details: {
            Location: 'Malad West',
            'Reason to Enter': 'Guest Visit',
            'Room Number / House Number': 'B-102',
          },
        },
      ],
    });
  }

  const event = await prisma.event.upsert({
    where: { eventCode: 'UBUNTU26' },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Ubuntu Fest',
      startDate: todayIso(),
      endDate: todayIso(),
      startTime: '09:00',
      endTime: '18:00',
      eventCode: 'UBUNTU26',
      fields: ['Full Name', 'College', 'Department', 'Roll No.'],
    },
  });

  await prisma.subAdmin.upsert({
    where: { loginId: 'gate1demo' },
    update: {},
    create: {
      organizationId: org.id,
      kind: SubAdminKind.GATE,
      loginId: 'gate1demo',
      passwordHash: guardPassHash,
      targetGateId: gate1.id,
    },
  });

  await prisma.subAdmin.upsert({
    where: { loginId: 'eventubuntu' },
    update: {},
    create: {
      organizationId: org.id,
      kind: SubAdminKind.EVENT,
      loginId: 'eventubuntu',
      passwordHash: eventPassHash,
      targetEventId: event.id,
    },
  });

  const existingReq = await prisma.eventRequest.count({ where: { eventId: event.id } });
  if (existingReq === 0) {
    await prisma.eventRequest.create({
      data: {
        eventId: event.id,
        individualUserId: amit.id,
        mobile: amit.mobile,
        status: EventRequestStatus.PENDING,
        data: {
          'Full Name': 'Amit Kumar',
          College: 'Sunshine College',
          Department: 'Computer Science',
          'Roll No.': 'CS-204',
        },
      },
    });
  }

  const existingNotifs = await prisma.notification.count({ where: { organizationId: org.id } });
  if (existingNotifs === 0) {
    await prisma.notification.create({
      data: {
        organizationId: org.id,
        title: 'Welcome to IDYEE',
        body: 'Your campus workspace is live with Gate 1, Gate 2, and Ubuntu Fest configured.',
      },
    });
  }

  console.log('Seed completed!');
  console.log('  Admin login:       IDY-DEMO01 / Demo@1234');
  console.log('  Gate Sub-Admin:    gate1demo / Gate@1234');
  console.log('  Event Admin:       eventubuntu / Event@1234');
  console.log('  Individual Demo:   Rahul Sharma (9876543210)');
  console.log('  Event Code:        UBUNTU26');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
