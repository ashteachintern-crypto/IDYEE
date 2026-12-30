import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { formatTimeNow, todayIso } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError, param } from '../middleware/error';

export const individualRouter = Router();

individualRouter.use(requireAuth, requireRole('INDIVIDUAL'));

const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name is required').optional(),
  mobile: z.string().trim().min(6, 'Mobile number is required').optional(),
  location: z.string().trim().optional(),
  reasonToEnter: z.string().trim().optional(),
  roomNumber: z.string().trim().optional(),
}).refine((data) => Object.values(data).some((value) => value !== undefined), {
  message: 'Provide at least one profile field to update',
});

const scanGateSchema = z.object({
  gateId: z.string().trim().min(1),
  formFields: z.array(z.string()).optional(),
  details: z.record(z.string(), z.string()).optional().default({}),
});

const scanEventSchema = z.object({
  eventId: z.string().trim().optional(),
  eventCode: z.string().trim().optional(),
});

const eventRequestSchema = z.object({
  data: z.record(z.string(), z.string()),
});

individualRouter.get('/profile', async (req, res) => {
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');
  res.json({ user });
});

individualRouter.put('/profile', async (req, res) => {
  const data = updateProfileSchema.parse(req.body);
  const user = await prisma.individualUser.update({
    where: { id: req.auth!.sub },
    data: {
      ...(data.name !== undefined ? { name: data.name } : {}),
      ...(data.mobile !== undefined ? { mobile: data.mobile } : {}),
      ...(data.location !== undefined ? { location: data.location } : {}),
      ...(data.reasonToEnter !== undefined ? { reasonToEnter: data.reasonToEnter } : {}),
      ...(data.roomNumber !== undefined ? { roomNumber: data.roomNumber } : {}),
    },
  });
  res.json({ user });
});

individualRouter.get('/activity', async (req, res) => {
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');
  const scope = req.query.scope === 'today' ? 'today' : 'all';

  const entries = await prisma.entry.findMany({
    where: {
      mobile: user.mobile,
      ...(scope === 'today' ? { entryDate: todayIso() } : {}),
    },
    orderBy: { enteredAt: 'desc' },
    take: 100,
    include: { gate: { select: { exitEnabled: true } } },
  });

  res.set('Cache-Control', 'no-store');
  res.json({ entries });
});

const gateFormSelect = {
  id: true,
  name: true,
  exitEnabled: true,
  fields: true,
  customFields: true,
  organization: { select: { id: true, org: true } },
} as const;

individualRouter.get('/available-gates', async (_req, res) => {
  const gates = await prisma.gate.findMany({
    select: gateFormSelect,
    orderBy: { name: 'asc' },
    take: 50,
  });
  res.set('Cache-Control', 'no-store');
  res.json({ gates });
});

individualRouter.get('/available-events', async (_req, res) => {
  const events = await prisma.event.findMany({
    select: {
      id: true,
      name: true,
      eventCode: true,
      startDate: true,
      endDate: true,
      startTime: true,
      endTime: true,
      organization: { select: { org: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ events });
});

async function loadCheckIn(userId: string, gateId: string) {
  const [user, gate] = await Promise.all([
    prisma.individualUser.findUnique({ where: { id: userId } }),
    prisma.gate.findUnique({ where: { id: gateId }, select: gateFormSelect }),
  ]);
  if (!user) throw new HttpError(404, 'User not found');
  if (!gate) throw new HttpError(404, 'Gate QR not recognized');

  const today = todayIso();
  const openEntry = gate.exitEnabled
    ? await prisma.entry.findFirst({
        where: { mobile: user.mobile, gateId, entryDate: today, exitTime: null },
        orderBy: { enteredAt: 'desc' },
      })
    : null;
  return { user, gate, today, openEntry };
}

individualRouter.get('/gates/:id', async (req, res) => {
  const { gate, openEntry } = await loadCheckIn(req.auth!.sub, param(req, 'id'));
  res.set('Cache-Control', 'no-store');
  res.json({ gate, openEntry });
});

individualRouter.post('/scan-gate', async (req, res) => {
  const { gateId, formFields, details } = scanGateSchema.parse(req.body);
  const { user, gate, today, openEntry } = await loadCheckIn(req.auth!.sub, gateId);
  if (openEntry) {
    res.json({ action: 'EXIT_CONFIRMATION_REQUIRED', entry: openEntry, gate });
    return;
  }

  // Keep the visitor's draft open if an admin edited the form during check-in.
  if (formFields && (formFields.length !== gate.fields.length || gate.fields.some((f) => !formFields.includes(f)))) {
    res.json({ action: 'FORM_UPDATED', gate });
    return;
  }

  const mergedDetails: Record<string, string> = {
    ...Object.fromEntries(gate.fields.map((field) => [field, Object.hasOwn(details, field) ? details[field].trim() : ''])),
    Location: details.Location?.trim() || user.location || '',
    'Reason to Enter': details['Reason to Enter']?.trim() || '',
    'Room Number / House Number': details['Room Number / House Number']?.trim() || '',
  };

  const entry = await prisma.entry.create({
    data: {
      organizationId: gate.organization.id,
      gateId: gate.id,
      gateName: gate.name,
      individualUserId: user.id,
      name: user.name,
      mobile: user.mobile,
      entryDate: today,
      entryTime: formatTimeNow(),
      details: mergedDetails,
    },
  });

  res.status(201).json({
    action: 'ENTRY_RECORDED',
    entry,
    gate: { id: gate.id, name: gate.name, exitEnabled: gate.exitEnabled },
  });
});

individualRouter.post('/entries/:id/exit', async (req, res) => {
  const id = param(req, 'id');
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');

  const entry = await prisma.entry.findFirst({
    where: { id, mobile: user.mobile },
  });
  if (!entry) throw new HttpError(404, 'Entry record not found');

  const updated = await prisma.entry.update({
    where: { id: entry.id },
    data: { exitTime: formatTimeNow(), exitedAt: new Date() },
  });

  res.json({ entry: updated });
});

individualRouter.get('/events/:eventCode', async (req, res) => {
  const code = param(req, 'eventCode').trim().toUpperCase();
  const event = await prisma.event.findUnique({
    where: { eventCode: code },
    select: {
      id: true,
      name: true,
      eventCode: true,
      startDate: true,
      endDate: true,
      startTime: true,
      endTime: true,
      fields: true,
      organization: { select: { org: true } },
    },
  });
  if (!event) throw new HttpError(404, 'Event ID not found');
  res.json({ event });
});

individualRouter.post('/events/:eventId/requests', async (req, res) => {
  const eventId = param(req, 'eventId');
  const { data } = eventRequestSchema.parse(req.body);
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');

  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) throw new HttpError(404, 'Event not found');

  for (const field of event.fields) {
    if (!String(data[field] ?? '').trim()) {
      throw new HttpError(400, `Please fill in "${field}"`);
    }
  }

  const request = await prisma.eventRequest.create({
    data: {
      eventId: event.id,
      individualUserId: user.id,
      mobile: user.mobile,
      data,
      status: 'PENDING',
    },
  });

  res.status(201).json({ request });
});

individualRouter.get('/passes', async (req, res) => {
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');

  const [participants, requests] = await Promise.all([
    prisma.eventParticipant.findMany({
      where: { mobile: user.mobile },
      include: { event: { select: { id: true, name: true, eventCode: true, startDate: true, endDate: true } } },
      orderBy: { approvedAt: 'desc' },
    }),
    prisma.eventRequest.findMany({
      where: { mobile: user.mobile, status: 'PENDING' },
      include: { event: { select: { id: true, name: true, eventCode: true, startDate: true, endDate: true } } },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  res.json({ approvedPasses: participants, requests });
});

individualRouter.post('/scan-event', async (req, res) => {
  const body = scanEventSchema.parse(req.body);
  if (!body.eventId && !body.eventCode) {
    throw new HttpError(400, 'Provide eventId or eventCode');
  }
  const user = await prisma.individualUser.findUnique({ where: { id: req.auth!.sub } });
  if (!user) throw new HttpError(404, 'User not found');

  const event = await prisma.event.findFirst({
    where: body.eventId
      ? { id: body.eventId }
      : { eventCode: body.eventCode!.trim().toUpperCase() },
  });
  if (!event) throw new HttpError(404, 'Event not found');

  const participant = await prisma.eventParticipant.findUnique({
    where: { eventId_mobile: { eventId: event.id, mobile: user.mobile } },
  });

  if (!participant) {
    res.status(403).json({
      verified: false,
      message: 'No approved participant record found. Entry verification failed.',
      event: { id: event.id, name: event.name, eventCode: event.eventCode },
    });
    return;
  }

  const scan = await prisma.eventScan.create({
    data: {
      eventId: event.id,
      participantId: participant.id,
      individualUserId: user.id,
      mobile: user.mobile,
      name: user.name,
      scanDate: todayIso(),
      scanTime: formatTimeNow(),
    },
  });

  const pData = (participant.data && typeof participant.data === 'object' ? participant.data : {}) as Record<
    string,
    string
  >;

  res.json({
    verified: true,
    participantName: pData['Full Name'] || user.name,
    event: { id: event.id, name: event.name, eventCode: event.eventCode },
    scan,
    message: 'Entry allowed. This ID remains valid for repeated entry during the event period.',
  });
});

individualRouter.get('/notifications', async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: {
      individualUserId: req.auth!.sub,
      NOT: { title: { startsWith: 'Pass Rejected:' } },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json({ notifications });
});

individualRouter.delete('/account', async (req, res) => {
  const userId = req.auth!.sub;
  const existing = await prisma.individualUser.findUnique({ where: { id: userId } });
  if (!existing) throw new HttpError(404, 'Account not found');

  await prisma.individualUser.delete({ where: { id: userId } });
  res.json({ deleted: true });
});
