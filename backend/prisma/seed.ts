import 'dotenv/config';
import { PrismaClient, SubAdminKind, EventRequestStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

function dateAt(dayOffset: number, hour = 12, minute = 0): Date {
  const value = new Date();
  value.setUTCHours(hour, minute, 0, 0);
  value.setUTCDate(value.getUTCDate() + dayOffset);
  return value;
}

function dateText(dayOffset: number): string {
  return dateAt(dayOffset).toISOString().slice(0, 10);
}

async function main() {
  const adminPassword = await bcrypt.hash('Demo@1234', 10);
  const gatePassword = await bcrypt.hash('Gate@1234', 10);
  const gateTwoPassword = await bcrypt.hash('Gate2@1234', 10);
  const vipPassword = await bcrypt.hash('Vip@1234', 10);
  const ubuntuPassword = await bcrypt.hash('Event@1234', 10);
  const techPassword = await bcrypt.hash('Tech@1234', 10);
  const alumniPassword = await bcrypt.hash('Alumni@1234', 10);

  const org = await prisma.organization.upsert({
    where: { userId: 'IDY-DEMO01' },
    update: {},
    create: {
      userId: 'IDY-DEMO01',
      org: 'Sunshine Heights',
      type: 'College',
      address: 'Goregaon East, Mumbai, Maharashtra',
      latitude: 19.1663,
      longitude: 72.8526,
      contact: 'Admin',
      mobile: '+919800000001',
      email: 'demo@idyee.app',
      passwordHash: adminPassword,
      plan: 'Coming Soon',
    },
  });

  const peopleSeed = [
    { name: 'Rahul Sharma', mobile: '9876543210', location: 'Goregaon East' },
    { name: 'Amit Kumar', mobile: '8765432109', location: 'Malad West' },
    { name: 'Priya Patel', mobile: '9898989898', location: 'Andheri West' },
    { name: 'Arjun Mehta', mobile: '9123456789', location: 'Borivali East' },
    { name: 'Sneha Iyer', mobile: '9988776655', location: 'Powai' },
    { name: 'Karan Shah', mobile: '9001122334', location: 'Kandivali West' },
  ];

  const people = new Map<string, { id: string; name: string; mobile: string; location: string }>();
  for (const item of peopleSeed) {
    const person = await prisma.individualUser.upsert({
      where: { mobile: item.mobile },
      update: { name: item.name, location: item.location, isVerified: true },
      create: { ...item, isVerified: true },
    });
    people.set(person.mobile, person);
  }

  const gateSpecs = [
    {
      name: 'Gate 1',
      exitEnabled: true,
      fields: ['Vehicle Number'],
      customFields: ['Reason to Enter', 'Company Name'],
    },
    {
      name: 'Gate 2',
      exitEnabled: true,
      fields: ['Vehicle Number'],
      customFields: ['Purpose of Visit', 'Department'],
    },
    {
      name: 'VIP Entrance',
      exitEnabled: true,
      fields: ['Vehicle Number'],
      customFields: ['Host Name', 'Visit Type'],
    },
  ];

  const gates = new Map<string, { id: string; name: string }>();
  for (const gate of gateSpecs) {
    const saved = await prisma.gate.upsert({
      where: { organizationId_name: { organizationId: org.id, name: gate.name } },
      update: {
        exitEnabled: gate.exitEnabled,
        fields: gate.fields,
        customFields: gate.customFields,
      },
      create: { organizationId: org.id, ...gate },
    });
    gates.set(saved.name, saved);
  }

  const eventSpecs = [
    {
      name: 'Ubuntu Fest',
      eventCode: 'UBUNTU26',
      startOffset: 0,
      endOffset: 1,
      startTime: '09:00',
      endTime: '18:00',
      fields: ['Name', 'Number', 'Email', 'College name', 'Department', 'Roll No.'],
    },
    {
      name: 'IDYEE Tech Summit',
      eventCode: 'TECHSUMMIT26',
      startOffset: 7,
      endOffset: 7,
      startTime: '10:00',
      endTime: '17:00',
      fields: ['Name', 'Number', 'Email', 'Company', 'Role'],
    },
    {
      name: 'Alumni Meetup',
      eventCode: 'ALUMNI26',
      startOffset: -7,
      endOffset: -7,
      startTime: '16:00',
      endTime: '20:00',
      fields: ['Name', 'Number', 'Email', 'Graduation Year'],
    },
  ];

  const events = new Map<string, { id: string; name: string; eventCode: string }>();
  for (const event of eventSpecs) {
    const saved = await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {
        name: event.name,
        startDate: dateText(event.startOffset),
        endDate: dateText(event.endOffset),
        startTime: event.startTime,
        endTime: event.endTime,
        fields: event.fields,
      },
      create: {
        organizationId: org.id,
        name: event.name,
        eventCode: event.eventCode,
        startDate: dateText(event.startOffset),
        endDate: dateText(event.endOffset),
        startTime: event.startTime,
        endTime: event.endTime,
        fields: event.fields,
      },
    });
    events.set(saved.eventCode, saved);
  }

  const subAdmins: Array<{ kind: SubAdminKind; loginId: string; passwordHash: string; targetGateId?: string; targetEventId?: string }> = [
    { kind: SubAdminKind.GATE, loginId: 'gate1demo', passwordHash: gatePassword, targetGateId: gates.get('Gate 1')!.id },
    { kind: SubAdminKind.GATE, loginId: 'gate2demo', passwordHash: gateTwoPassword, targetGateId: gates.get('Gate 2')!.id },
    { kind: SubAdminKind.GATE, loginId: 'vipdemo', passwordHash: vipPassword, targetGateId: gates.get('VIP Entrance')!.id },
    { kind: SubAdminKind.EVENT, loginId: 'eventubuntu', passwordHash: ubuntuPassword, targetEventId: events.get('UBUNTU26')!.id },
    { kind: SubAdminKind.EVENT, loginId: 'eventtech', passwordHash: techPassword, targetEventId: events.get('TECHSUMMIT26')!.id },
    { kind: SubAdminKind.EVENT, loginId: 'eventalumni', passwordHash: alumniPassword, targetEventId: events.get('ALUMNI26')!.id },
  ];

  for (const sub of subAdmins) {
    await prisma.subAdmin.upsert({
      where: { loginId: sub.loginId },
      update: { isActive: true },
      create: {
        organizationId: org.id,
        kind: sub.kind,
        loginId: sub.loginId,
        passwordHash: sub.passwordHash,
        targetGateId: sub.targetGateId ?? null,
        targetEventId: sub.targetEventId ?? null,
        isActive: true,
      },
    });
  }

  const entrySpecs = [
    {
      id: 'demo-entry-rahul-today',
      personMobile: '9876543210',
      gateName: 'Gate 1',
      dayOffset: 0,
      entryTime: '09:15 AM',
      hour: 9,
      minute: 15,
      exitHour: null as number | null,
      exitMinute: null as number | null,
      exitTime: null as string | null,
      details: { 'Reason to Enter': 'Delivery', 'Vehicle Number': 'MH-02-AB-1234', 'Company Name': 'QuickShip' },
    },
    {
      id: 'demo-entry-amit-yesterday',
      personMobile: '8765432109',
      gateName: 'Gate 1',
      dayOffset: -1,
      entryTime: '03:40 PM',
      hour: 15,
      minute: 40,
      exitHour: 16,
      exitMinute: 10,
      exitTime: '04:10 PM',
      details: { 'Reason to Enter': 'Parent Visit', 'Vehicle Number': 'MH-02-CD-5678', 'Company Name': 'Family' },
    },
    {
      id: 'demo-entry-priya-today',
      personMobile: '9898989898',
      gateName: 'Gate 2',
      dayOffset: 0,
      entryTime: '10:05 AM',
      hour: 10,
      minute: 5,
      exitHour: null,
      exitMinute: null,
      exitTime: null,
      details: { 'Purpose of Visit': 'Student', 'Vehicle Number': 'MH-03-EF-1122', Department: 'Computer Science' },
    },
    {
      id: 'demo-entry-arjun-two-days',
      personMobile: '9123456789',
      gateName: 'Gate 2',
      dayOffset: -2,
      entryTime: '08:10 AM',
      hour: 8,
      minute: 10,
      exitHour: 11,
      exitMinute: 30,
      exitTime: '11:30 AM',
      details: { 'Purpose of Visit': 'Maintenance', 'Vehicle Number': 'MH-04-GH-3344', Department: 'Facilities' },
    },
    {
      id: 'demo-entry-sneha-vip',
      personMobile: '9988776655',
      gateName: 'VIP Entrance',
      dayOffset: -3,
      entryTime: '01:00 PM',
      hour: 13,
      minute: 0,
      exitHour: 15,
      exitMinute: 25,
      exitTime: '03:25 PM',
      details: { 'Host Name': 'Admin Office', 'Visit Type': 'Meeting', 'Vehicle Number': 'MH-01-JK-7788' },
    },
    {
      id: 'demo-entry-karan-four-days',
      personMobile: '9001122334',
      gateName: 'Gate 1',
      dayOffset: -4,
      entryTime: '05:45 PM',
      hour: 17,
      minute: 45,
      exitHour: 18,
      exitMinute: 20,
      exitTime: '06:20 PM',
      details: { 'Reason to Enter': 'Parcel Drop', 'Vehicle Number': 'MH-02-LM-9900', 'Company Name': 'ParcelPoint' },
    },
    {
      id: 'demo-entry-amit-today',
      personMobile: '8765432109',
      gateName: 'Gate 2',
      dayOffset: 0,
      entryTime: '02:20 PM',
      hour: 14,
      minute: 20,
      exitHour: null,
      exitMinute: null,
      exitTime: null,
      details: { 'Purpose of Visit': 'Admissions Office', 'Vehicle Number': 'MH-02-CD-5678', Department: 'Admissions' },
    },
  ];

  for (const item of entrySpecs) {
    const person = people.get(item.personMobile)!;
    const gate = gates.get(item.gateName)!;
    const exitedAt =
      item.exitHour === null || item.exitMinute === null
        ? null
        : dateAt(item.dayOffset, item.exitHour, item.exitMinute);
    await prisma.entry.upsert({
      where: { id: item.id },
      update: {
        gateId: gate.id,
        gateName: gate.name,
        individualUserId: person.id,
        name: person.name,
        mobile: person.mobile,
        entryDate: dateText(item.dayOffset),
        entryTime: item.entryTime,
        enteredAt: dateAt(item.dayOffset, item.hour, item.minute),
        exitTime: item.exitTime,
        exitedAt,
        details: item.details,
      },
      create: {
        id: item.id,
        organizationId: org.id,
        gateId: gate.id,
        gateName: gate.name,
        individualUserId: person.id,
        name: person.name,
        mobile: person.mobile,
        entryDate: dateText(item.dayOffset),
        entryTime: item.entryTime,
        enteredAt: dateAt(item.dayOffset, item.hour, item.minute),
        exitTime: item.exitTime,
        exitedAt,
        details: item.details,
      },
    });
  }

  const requestSpecs: Array<{ eventCode: string; mobile: string; status: EventRequestStatus; data: Record<string, string> }> = [
    { eventCode: 'UBUNTU26', mobile: '8765432109', status: EventRequestStatus.PENDING, data: { 'Full Name': 'Amit Kumar', College: 'Sunshine College', Department: 'Computer Science', 'Roll No.': 'CS-204' } },
    { eventCode: 'UBUNTU26', mobile: '9898989898', status: EventRequestStatus.APPROVED, data: { 'Full Name': 'Priya Patel', College: 'Sunshine College', Department: 'Information Technology', 'Roll No.': 'IT-118' } },
    { eventCode: 'UBUNTU26', mobile: '9123456789', status: EventRequestStatus.REJECTED, data: { 'Full Name': 'Arjun Mehta', College: 'Sunshine College', Department: 'Mechanical Engineering', 'Roll No.': 'ME-042' } },
    { eventCode: 'UBUNTU26', mobile: '9876543210', status: EventRequestStatus.APPROVED, data: { 'Full Name': 'Rahul Sharma', College: 'Sunshine College', Department: 'Electronics', 'Roll No.': 'EC-091' } },
    { eventCode: 'TECHSUMMIT26', mobile: '9988776655', status: EventRequestStatus.APPROVED, data: { 'Full Name': 'Sneha Iyer', Company: 'Northstar Labs', Role: 'Product Designer' } },
    { eventCode: 'TECHSUMMIT26', mobile: '9001122334', status: EventRequestStatus.PENDING, data: { 'Full Name': 'Karan Shah', Company: 'PixelWorks', Role: 'Software Engineer' } },
    { eventCode: 'ALUMNI26', mobile: '9876543210', status: EventRequestStatus.PENDING, data: { 'Full Name': 'Rahul Sharma', 'Graduation Year': '2022' } },
    { eventCode: 'ALUMNI26', mobile: '8765432109', status: EventRequestStatus.APPROVED, data: { 'Full Name': 'Amit Kumar', 'Graduation Year': '2020' } },
  ];

  const savedRequests = new Map<string, { id: string; data: Record<string, string> }>();
  for (let index = 0; index < requestSpecs.length; index += 1) {
    const item = requestSpecs[index];
    const event = events.get(item.eventCode)!;
    const person = people.get(item.mobile)!;
    const decidedAt = item.status === EventRequestStatus.PENDING ? null : dateAt(-1, 12, 0);
    const existing = await prisma.eventRequest.findFirst({
      where: { eventId: event.id, mobile: item.mobile },
      orderBy: { createdAt: 'asc' },
    });
    const values = {
      individualUserId: person.id,
      status: item.status,
      data: item.data,
      decidedAt,
    };
    const saved = existing
      ? await prisma.eventRequest.update({ where: { id: existing.id }, data: values })
      : await prisma.eventRequest.create({
          data: {
            eventId: event.id,
            mobile: item.mobile,
            createdAt: dateAt(-2 + (index % 2), 10 + (index % 7), 15),
            ...values,
          },
        });
    savedRequests.set(item.eventCode + ':' + item.mobile, { id: saved.id, data: item.data });
  }

  const participantSpecs = [
    { eventCode: 'UBUNTU26', mobile: '9898989898' },
    { eventCode: 'UBUNTU26', mobile: '9876543210' },
    { eventCode: 'TECHSUMMIT26', mobile: '9988776655' },
    { eventCode: 'ALUMNI26', mobile: '8765432109' },
  ];

  const participants = new Map<string, { id: string; eventId: string; mobile: string }>();
  for (const item of participantSpecs) {
    const event = events.get(item.eventCode)!;
    const person = people.get(item.mobile)!;
    const request = savedRequests.get(item.eventCode + ':' + item.mobile)!;
    const participant = await prisma.eventParticipant.upsert({
      where: { eventId_mobile: { eventId: event.id, mobile: item.mobile } },
      update: {
        requestId: request.id,
        individualUserId: person.id,
        data: request.data,
        approvedAt: dateAt(-1, 12, 0),
      },
      create: {
        eventId: event.id,
        requestId: request.id,
        individualUserId: person.id,
        mobile: item.mobile,
        data: request.data,
        approvedAt: dateAt(-1, 12, 0),
      },
    });
    participants.set(item.eventCode + ':' + item.mobile, participant);
  }

  const scanSpecs = [
    { id: 'demo-scan-ubuntu-priya', eventCode: 'UBUNTU26', mobile: '9898989898', dayOffset: 0, scanTime: '10:12 AM' },
    { id: 'demo-scan-ubuntu-rahul', eventCode: 'UBUNTU26', mobile: '9876543210', dayOffset: 0, scanTime: '11:05 AM' },
    { id: 'demo-scan-tech-sneha', eventCode: 'TECHSUMMIT26', mobile: '9988776655', dayOffset: 7, scanTime: '10:20 AM' },
    { id: 'demo-scan-alumni-amit', eventCode: 'ALUMNI26', mobile: '8765432109', dayOffset: -7, scanTime: '05:15 PM' },
  ];

  for (const scan of scanSpecs) {
    const event = events.get(scan.eventCode)!;
    const person = people.get(scan.mobile)!;
    const participant = participants.get(scan.eventCode + ':' + scan.mobile)!;
    const time = scan.scanTime.split(':');
    const hour = Number(time[0]) + (scan.scanTime.includes('PM') && !scan.scanTime.startsWith('12') ? 12 : 0);
    const minute = Number(time[1].slice(0, 2));
    await prisma.eventScan.upsert({
      where: { id: scan.id },
      update: {
        eventId: event.id,
        participantId: participant.id,
        individualUserId: person.id,
        mobile: person.mobile,
        name: person.name,
        scanDate: dateText(scan.dayOffset),
        scanTime: scan.scanTime,
        scannedAt: dateAt(scan.dayOffset, hour, minute),
      },
      create: {
        id: scan.id,
        eventId: event.id,
        participantId: participant.id,
        individualUserId: person.id,
        mobile: person.mobile,
        name: person.name,
        scanDate: dateText(scan.dayOffset),
        scanTime: scan.scanTime,
        scannedAt: dateAt(scan.dayOffset, hour, minute),
      },
    });
  }

  const notifications = [
    { id: 'demo-notification-pending', title: 'New event request', body: 'Amit Kumar requested access to Ubuntu Fest.' },
    { id: 'demo-notification-approved', title: 'Event registration approved', body: 'Priya Patel is approved for Ubuntu Fest.' },
    { id: 'demo-notification-gate', title: 'Gate activity', body: 'A visitor checked in at Gate 2.' },
  ];

  for (const notification of notifications) {
    await prisma.notification.upsert({
      where: { id: notification.id },
      update: { title: notification.title, body: notification.body },
      create: { id: notification.id, organizationId: org.id, ...notification },
    });
  }

  const individualNotifications = [
    { id: 'demo-notification-rahul', mobile: '9876543210', title: 'Ubuntu Fest registration', body: 'Your registration for Ubuntu Fest is approved.' },
    { id: 'demo-notification-amit', mobile: '8765432109', title: 'Ubuntu Fest request', body: 'Your Ubuntu Fest registration is waiting for approval.' },
  ];

  for (const notification of individualNotifications) {
    const person = people.get(notification.mobile)!;
    await prisma.notification.upsert({
      where: { id: notification.id },
      update: { title: notification.title, body: notification.body, individualUserId: person.id },
      create: { id: notification.id, individualUserId: person.id, title: notification.title, body: notification.body },
    });
  }

  const supportIssues: Array<{ id: string; role: string; category: string; message: string; contact: string; status: string; organizationId?: string; individualUserId?: string }> = [
    {
      id: 'demo-support-open',
      role: 'INDIVIDUAL',
      category: 'Entry pass',
      message: 'My QR pass is not loading on the event screen.',
      contact: '9876543210',
      status: 'OPEN',
      individualUserId: people.get('9876543210')!.id,
    },
    {
      id: 'demo-support-review',
      role: 'GATE_SUBADMIN',
      category: 'Scanner',
      message: 'The Gate 2 scanner needs a camera permission check.',
      contact: '8765432109',
      status: 'IN_PROGRESS',
      organizationId: org.id,
    },
    {
      id: 'demo-support-resolved',
      role: 'ADMIN',
      category: 'Account',
      message: 'Demo organization profile setup completed.',
      contact: '+919800000001',
      status: 'RESOLVED',
      organizationId: org.id,
    },
  ];

  for (const issue of supportIssues) {
    await prisma.supportIssue.upsert({
      where: { id: issue.id },
      update: {
        role: issue.role,
        category: issue.category,
        message: issue.message,
        contact: issue.contact,
        status: issue.status,
        organizationId: issue.organizationId ?? null,
        individualUserId: issue.individualUserId ?? null,
      },
      create: { ...issue, organizationId: issue.organizationId ?? null, individualUserId: issue.individualUserId ?? null },
    });
  }

  const welcome = await prisma.notification.findFirst({
    where: { organizationId: org.id, title: 'Welcome to IDYEE' },
  });
  if (welcome) {
    await prisma.notification.update({
      where: { id: welcome.id },
      data: { body: 'Your demo workspace is ready with three gates, three events, visitor logs, registrations, scans, and support tickets.' },
    });
  } else {
    await prisma.notification.create({
      data: {
        organizationId: org.id,
        title: 'Welcome to IDYEE',
        body: 'Your demo workspace is ready with three gates, three events, visitor logs, registrations, scans, and support tickets.',
      },
    });
  }

  console.log('Seed completed with three gates, three events, seven visitor entries, requests in all statuses, scans, notifications, and support tickets.');
  console.log('  Main Admin:       IDY-DEMO01 / Demo@1234');
  console.log('  Gate 1 Admin:     gate1demo / Gate@1234');
  console.log('  Gate 2 Admin:     gate2demo / Gate2@1234');
  console.log('  VIP Gate Admin:   vipdemo / Vip@1234');
  console.log('  Ubuntu Event:     eventubuntu / Event@1234');
  console.log('  Tech Summit:      eventtech / Tech@1234');
  console.log('  Alumni Meetup:    eventalumni / Alumni@1234');
  console.log('  Individual:       Rahul Sharma / 9876543210');
  console.log('  Event Codes:      UBUNTU26, TECHSUMMIT26, ALUMNI26');
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
