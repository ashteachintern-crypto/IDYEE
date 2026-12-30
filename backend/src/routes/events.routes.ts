import { Router } from 'express';
import { z } from 'zod';
import { EventRequestStatus } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { buildEventQrPayload, generateEventCode } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError, param } from '../middleware/error';

export const eventsRouter = Router();

eventsRouter.use(requireAuth, requireRole('ADMIN', 'EVENT_SUBADMIN'));

const REQUIRED_EVENT_CARD_FIELDS = ['Name', 'Number', 'Email', 'College name'] as const;

function withRequiredEventCardFields(fields: string[]): string[] {
  const required = new Set(REQUIRED_EVENT_CARD_FIELDS.map((field) => field.toLowerCase()));
  const custom = fields.filter((field) => field.trim() && !required.has(field.trim().toLowerCase()));
  return [...REQUIRED_EVENT_CARD_FIELDS, ...custom];
}

const createEventSchema = z
  .object({
    name: z.string().trim().min(2, 'Event name is required').max(100),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    startTime: z.string().trim().min(3),
    endTime: z.string().trim().min(3),
    fields: z.array(z.string().trim().min(1)).optional().default([...REQUIRED_EVENT_CARD_FIELDS]),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date cannot be before start date',
    path: ['endDate'],
  });

const updateFieldsSchema = z.object({
  fields: z.array(z.string().trim().min(1)).min(1, 'Add at least one field'),
});

const updateScheduleSchema = z
  .object({
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD'),
    startTime: z.string().trim().min(3, 'Start time is required'),
    endTime: z.string().trim().min(3, 'End time is required'),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date cannot be before start date',
    path: ['endDate'],
  });

const decideSchema = z.object({
  approve: z.boolean(),
});

const announcementSchema = z.object({
  title: z.string().trim().min(2, 'Title is required').max(120),
  body: z.string().trim().min(2, 'Message is required').max(1000),
});

eventsRouter.get('/', async (req, res) => {
  const auth = req.auth!;
  const events = await prisma.event.findMany({
    where: {
      organizationId: auth.orgId!,
      ...(auth.role === 'EVENT_SUBADMIN' && auth.eventId ? { id: auth.eventId } : {}),
    },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: {
          requests: { where: { status: EventRequestStatus.PENDING } },
          participants: true,
          scans: true,
        },
      },
    },
  });

  res.json({ events });
});

eventsRouter.post('/', requireRole('ADMIN'), async (req, res) => {
  const data = createEventSchema.parse(req.body);
  let eventCode = generateEventCode(data.name);
  while (await prisma.event.findUnique({ where: { eventCode } })) {
    eventCode = generateEventCode(data.name);
  }

  const event = await prisma.event.create({
    data: {
      organizationId: req.auth!.orgId!,
      name: data.name,
      startDate: data.startDate,
      endDate: data.endDate,
      startTime: data.startTime,
      endTime: data.endTime,
      eventCode,
      fields: withRequiredEventCardFields(data.fields),
    },
    include: {
      requests: true,
      participants: true,
      scans: true,
    },
  });

  res.status(201).json({
    event,
    qrPayload: {
      app: buildEventQrPayload(event.eventCode, 'app'),
      browser: buildEventQrPayload(event.eventCode, 'browser'),
    },
  });
});

eventsRouter.get('/:id', async (req, res) => {
  const auth = req.auth!;
  const id = param(req, 'id');
  if (auth.role === 'EVENT_SUBADMIN' && auth.eventId !== id) {
    throw new HttpError(403, 'You can only manage your assigned event');
  }

  const event = await prisma.event.findFirst({
    where: { id, organizationId: auth.orgId! },
    include: {
      requests: { orderBy: { createdAt: 'desc' } },
      participants: { orderBy: { approvedAt: 'desc' } },
      scans: { orderBy: { scannedAt: 'desc' }, take: 100 },
    },
  });
  if (!event) throw new HttpError(404, 'Event not found');

  res.set('Cache-Control', 'no-store');
  res.json({
    event,
    qrPayload: {
      app: buildEventQrPayload(event.eventCode, 'app'),
      browser: buildEventQrPayload(event.eventCode, 'browser'),
    },
  });
});

eventsRouter.put('/:id/fields', async (req, res) => {
  const auth = req.auth!;
  const id = param(req, 'id');
  if (auth.role === 'EVENT_SUBADMIN' && auth.eventId !== id) {
    throw new HttpError(403, 'You can only manage your assigned event');
  }

  const { fields } = updateFieldsSchema.parse(req.body);
  const existing = await prisma.event.findFirst({ where: { id, organizationId: auth.orgId! } });
  if (!existing) throw new HttpError(404, 'Event not found');

  const event = await prisma.event.update({
    where: { id },
    data: { fields: withRequiredEventCardFields(fields) },
  });

  res.json({ event });
});

eventsRouter.put('/:id/schedule', requireRole('ADMIN'), async (req, res) => {
  const auth = req.auth!;
  const id = param(req, 'id');

  const data = updateScheduleSchema.parse(req.body);
  const existing = await prisma.event.findFirst({ where: { id, organizationId: auth.orgId! } });
  if (!existing) throw new HttpError(404, 'Event not found');

  const event = await prisma.event.update({
    where: { id },
    data: {
      startDate: data.startDate,
      endDate: data.endDate,
      startTime: data.startTime,
      endTime: data.endTime,
    },
  });

  res.json({ event });
});

eventsRouter.post('/:id/requests/:requestId/decide', async (req, res) => {
  const auth = req.auth!;
  const eventId = param(req, 'id');
  const requestId = param(req, 'requestId');
  if (auth.role === 'EVENT_SUBADMIN' && auth.eventId !== eventId) {
    throw new HttpError(403, 'You can only manage your assigned event');
  }

  const { approve } = decideSchema.parse(req.body);
  const event = await prisma.event.findFirst({ where: { id: eventId, organizationId: auth.orgId! } });
  if (!event) throw new HttpError(404, 'Event not found');

  const request = await prisma.eventRequest.findFirst({
    where: { id: requestId, eventId },
  });
  if (!request) throw new HttpError(404, 'Registration request not found');

  const result = await prisma.$transaction(async (tx) => {
    const updatedReq = await tx.eventRequest.update({
      where: { id: request.id },
      data: {
        status: approve ? EventRequestStatus.APPROVED : EventRequestStatus.REJECTED,
        decidedAt: new Date(),
      },
    });

    let participant = null;
    if (approve) {
      participant = await tx.eventParticipant.upsert({
        where: { eventId_mobile: { eventId: event.id, mobile: request.mobile } },
        update: { data: request.data as object, requestId: request.id },
        create: {
          eventId: event.id,
          requestId: request.id,
          individualUserId: request.individualUserId,
          mobile: request.mobile,
          data: request.data as object,
        },
      });
    }

    if (approve) {
      const reqData = (request.data && typeof request.data === 'object' ? request.data : {}) as Record<
        string,
        string
      >;
      const participantName = reqData['Full Name'] || reqData.Name || request.mobile;

      await tx.notification.create({
        data: {
          organizationId: event.organizationId,
          title: 'Event registration approved',
          body: `${participantName} is approved for ${event.name}.`,
        },
      });

      if (request.individualUserId) {
        await tx.notification.create({
          data: {
            individualUserId: request.individualUserId,
            title: `Pass Approved: ${event.name}`,
            body: `Your registration for ${event.name} (${event.eventCode}) has been approved.`,
          },
        });
      }
    }

    return { request: updatedReq, participant };
  });

  res.json(result);
});

eventsRouter.get('/:id/participants', async (req, res) => {
  const auth = req.auth!;
  const eventId = param(req, 'id');
  if (auth.role === 'EVENT_SUBADMIN' && auth.eventId !== eventId) {
    throw new HttpError(403, 'You can only manage your assigned event');
  }

  const event = await prisma.event.findFirst({ where: { id: eventId, organizationId: auth.orgId! } });
  if (!event) throw new HttpError(404, 'Event not found');

  const rawFilters = typeof req.query.filters === 'string' ? req.query.filters : '';
  let filterPairs: Array<[string, string]> = [];
  if (rawFilters) {
    try {
      const parsed = JSON.parse(rawFilters) as Record<string, string>;
      filterPairs = Object.entries(parsed)
        .map(([k, v]): [string, string] => [k, String(v ?? '').trim().toLowerCase()])
        .filter(([, v]) => v.length > 0);
    } catch {
      throw new HttpError(400, 'Invalid filters JSON');
    }
  }

  const participants = await prisma.eventParticipant.findMany({
    where: { eventId },
    orderBy: { approvedAt: 'desc' },
  });

  const filtered = filterPairs.length
    ? participants.filter((p) => {
        const d = (p.data && typeof p.data === 'object' && !Array.isArray(p.data) ? p.data : {}) as Record<
          string,
          unknown
        >;
        return filterPairs.every(([k, v]) => String(d[k] ?? '').toLowerCase().includes(v));
      })
    : participants;

  res.json({ participants: filtered });
});

eventsRouter.post('/:id/announcement', async (req, res) => {
  const auth = req.auth!;
  const eventId = param(req, 'id');
  if (auth.role === 'EVENT_SUBADMIN' && auth.eventId !== eventId) {
    throw new HttpError(403, 'You can only manage your assigned event');
  }

  const data = announcementSchema.parse(req.body);
  const event = await prisma.event.findFirst({
    where: { id: eventId, organizationId: auth.orgId! },
  });
  if (!event) throw new HttpError(404, 'Event not found');

  const participants = await prisma.eventParticipant.findMany({
    where: { eventId: event.id },
    select: { individualUserId: true, mobile: true },
  });

  const userIds = new Set<string>(
    participants.map((p) => p.individualUserId).filter((id): id is string => Boolean(id)),
  );
  const unresolvedMobiles = participants.filter((p) => !p.individualUserId).map((p) => p.mobile);
  if (unresolvedMobiles.length > 0) {
    const usersByMobile = await prisma.individualUser.findMany({
      where: { mobile: { in: unresolvedMobiles } },
      select: { id: true },
    });
    usersByMobile.forEach((u) => userIds.add(u.id));
  }

  const recipientIds = Array.from(userIds);
  if (recipientIds.length > 0) {
    await prisma.notification.createMany({
      data: recipientIds.map((individualUserId) => ({
        individualUserId,
        title: `${event.name}: ${data.title}`,
        body: data.body,
      })),
    });
  }

  res.status(201).json({ notifiedCount: recipientIds.length });
});

eventsRouter.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const id = param(req, 'id');
  const existing = await prisma.event.findFirst({
    where: { id, organizationId: req.auth!.orgId! },
  });
  if (!existing) throw new HttpError(404, 'Event not found');

  await prisma.event.delete({ where: { id } });
  res.json({ deleted: true });
});
