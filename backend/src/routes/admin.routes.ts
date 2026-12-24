import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { buildCsv, todayIso } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError } from '../middleware/error';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('ADMIN'));

const profileUpdateSchema = z.object({
  org: z.string().trim().min(2),
  type: z.string().trim().min(2),
  address: z.string().trim().optional().default(''),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  contact: z.string().trim().min(2),
  mobile: z.string().trim().min(6),
  email: z.string().trim().email(),
});

const notificationCreateSchema = z.object({
  title: z.string().trim().min(2),
  body: z.string().trim().min(2),
});

adminRouter.get('/dashboard', async (req, res) => {
  const orgId = req.auth!.orgId!;
  const gateId = typeof req.query.gateId === 'string' ? req.query.gateId.trim() : '';
  const today = todayIso();

  const [org, totalEntries, todayEntries, activeVisits, eventsCount, gates, events, recentEntries] =
    await Promise.all([
      prisma.organization.findUnique({
        where: { id: orgId },
        select: { id: true, userId: true, org: true, contact: true, type: true, plan: true },
      }),
      prisma.entry.count({ where: { organizationId: orgId } }),
      prisma.entry.count({ where: { organizationId: orgId, entryDate: today } }),
      prisma.entry.count({ where: { organizationId: orgId, exitTime: null } }),
      prisma.event.count({ where: { organizationId: orgId } }),
      prisma.gate.findMany({ where: { organizationId: orgId }, orderBy: { createdAt: 'asc' } }),
      prisma.event.findMany({
        where: { organizationId: orgId },
        orderBy: { createdAt: 'desc' },
        include: {
          _count: {
            select: {
              requests: { where: { status: 'PENDING' } },
              participants: true,
              scans: true,
            },
          },
        },
      }),
      prisma.entry.findMany({
        where: { organizationId: orgId, ...(gateId ? { gateId } : {}) },
        orderBy: { enteredAt: 'desc' },
        take: gateId ? 10 : 25,
      }),
    ]);

  res.set('Cache-Control', 'no-store');
  res.json({
    admin: org,
    stats: {
      totalEntries,
      todayEntries,
      activeVisits,
      eventsCount,
    },
    gates,
    events,
    recentEntries,
  });
});

adminRouter.get('/profile', async (req, res) => {
  const org = await prisma.organization.findUnique({
    where: { id: req.auth!.orgId! },
    select: {
      id: true,
      userId: true,
      org: true,
      type: true,
      address: true,
      latitude: true,
      longitude: true,
      contact: true,
      mobile: true,
      email: true,
      plan: true,
    },
  });
  if (!org) throw new HttpError(404, 'Organization not found');
  res.json({ admin: org });
});

adminRouter.put('/profile', async (req, res) => {
  const data = profileUpdateSchema.parse(req.body);
  const org = await prisma.organization.update({
    where: { id: req.auth!.orgId! },
    data: {
      org: data.org,
      type: data.type,
      address: data.address,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      contact: data.contact,
      mobile: data.mobile,
      email: data.email.toLowerCase(),
    },
    select: {
      id: true,
      userId: true,
      org: true,
      type: true,
      address: true,
      latitude: true,
      longitude: true,
      contact: true,
      mobile: true,
      email: true,
      plan: true,
    },
  });
  res.json({ admin: org });
});

adminRouter.get('/subscription', async (_req, res) => {
  res.json({
    plans: [
      {
        id: 'monthly',
        name: 'Monthly Plan',
        price: 'Coming Soon',
        description: 'Monthly subscription details will be available later.',
        features: ['Unlimited gates & QR passes', 'Sub-admin logins', 'CSV entry reports', 'Event ID cards'],
      },
      {
        id: 'yearly',
        name: 'Yearly Plan',
        price: 'Coming Soon',
        description: 'Yearly subscription details will be available later.',
        features: ['Everything in Monthly', 'Priority support', 'Multi-location analytics', 'Custom branding'],
      },
    ],
  });
});

adminRouter.get('/notifications', async (req, res) => {
  const notifications = await prisma.notification.findMany({
    where: { organizationId: req.auth!.orgId! },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  res.json({ notifications });
});

adminRouter.post('/notifications', async (req, res) => {
  const data = notificationCreateSchema.parse(req.body);
  const notification = await prisma.notification.create({
    data: {
      organizationId: req.auth!.orgId!,
      title: data.title,
      body: data.body,
    },
  });
  res.status(201).json({ notification });
});

adminRouter.get('/reports/export', async (req, res) => {
  const orgId = req.auth!.orgId!;
  const from = typeof req.query.from === 'string' && req.query.from ? req.query.from : todayIso();
  const to = typeof req.query.to === 'string' && req.query.to ? req.query.to : todayIso();
  const gateId = typeof req.query.gateId === 'string' && req.query.gateId !== 'ALL' ? req.query.gateId : undefined;

  const entries = await prisma.entry.findMany({
    where: {
      organizationId: orgId,
      entryDate: { gte: from, lte: to },
      ...(gateId ? { gateId } : {}),
    },
    orderBy: { enteredAt: 'asc' },
  });

  const fixedDetailKeys = ['Location', 'Reason to Enter', 'Room Number / House Number'];
  const optionalKeys = ['Biometric', 'Face Photo', 'Signature', 'Vehicle Number', 'Vehicle Photo'];
  const reserved = new Set([...fixedDetailKeys, ...optionalKeys]);
  const customKeys = Array.from(
    new Set(
      entries
        .flatMap((entry) => {
          const d = entry.details;
          return d && typeof d === 'object' && !Array.isArray(d) ? Object.keys(d) : [];
        })
        .filter((k) => !reserved.has(k)),
    ),
  );
  const headers = [
    '#',
    'Name',
    'Number',
    'Location',
    'Reason to Enter',
    'Room Number / House Number',
    'Date',
    'Time',
    'Exit Time',
    'Gate',
    ...optionalKeys,
    ...customKeys,
  ];
  const rows = entries.map((entry, idx) => {
    const details =
      entry.details && typeof entry.details === 'object' && !Array.isArray(entry.details)
        ? (entry.details as Record<string, unknown>)
        : {};
    const formatOpt = (k: string) => {
      const val = String(details[k] ?? '');
      if (!val) return '';
      if (k === 'Face Photo' || k === 'Vehicle Photo') return val.startsWith('data:') ? 'Captured' : val;
      if (k === 'Signature') return val.startsWith('sig:') ? 'Signed' : val;
      return val;
    };
    return [
      idx + 1,
      entry.name,
      entry.mobile,
      ...fixedDetailKeys.map((k) => String(details[k] ?? '')),
      entry.entryDate,
      entry.entryTime,
      entry.exitTime ?? '',
      entry.gateName,
      ...optionalKeys.map(formatOpt),
      ...customKeys.map((k) => String(details[k] ?? '')),
    ];
  });

  const csv = buildCsv(headers, rows);
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="IDYEE-Report-${from}-to-${to}.csv"`);
  res.send(csv);
});

adminRouter.delete('/account', async (req, res) => {
  const orgId = req.auth!.orgId!;
  const existing = await prisma.organization.findUnique({ where: { id: orgId } });
  if (!existing) throw new HttpError(404, 'Account not found');

  await prisma.organization.delete({ where: { id: orgId } });
  res.json({ deleted: true });
});
