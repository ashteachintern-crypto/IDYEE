import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { formatTimeNow, todayIso } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError, param } from '../middleware/error';

export const entriesRouter = Router();

entriesRouter.use(requireAuth, requireRole('ADMIN', 'GATE_SUBADMIN'));

const createEntrySchema = z.object({
  gateId: z.string().trim().min(1),
  name: z.string().trim().min(1, 'Name is required'),
  mobile: z.string().trim().min(6, 'Mobile number is required'),
  details: z.record(z.string(), z.string()).optional().default({}),
});

const scanUserSchema = z.object({
  gateId: z.string().trim().min(1),
  userQrId: z.string().trim().min(1),
});

entriesRouter.get('/', async (req, res) => {
  const auth = req.auth!;
  const gateId =
    auth.role === 'GATE_SUBADMIN'
      ? auth.gateId
      : typeof req.query.gateId === 'string' && req.query.gateId && req.query.gateId !== 'ALL'
        ? req.query.gateId
        : undefined;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const date = typeof req.query.date === 'string' && req.query.date ? req.query.date : undefined;

  const entries = await prisma.entry.findMany({
    where: {
      organizationId: auth.orgId!,
      ...(gateId ? { gateId } : {}),
      ...(date ? { entryDate: date } : {}),
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { mobile: { contains: search } },
            ],
          }
        : {}),
    },
    orderBy: { enteredAt: 'desc' },
    take: 250,
  });

  res.json({ entries });
});

entriesRouter.post('/', async (req, res) => {
  const auth = req.auth!;
  const data = createEntrySchema.parse(req.body);
  if (auth.role === 'GATE_SUBADMIN' && auth.gateId !== data.gateId) {
    throw new HttpError(403, 'You can only record entries for your assigned gate');
  }

  const gate = await prisma.gate.findFirst({
    where: { id: data.gateId, organizationId: auth.orgId! },
  });
  if (!gate) throw new HttpError(404, 'Gate not found');

  const individual = await prisma.individualUser.findUnique({ where: { mobile: data.mobile } });

  const entry = await prisma.entry.create({
    data: {
      organizationId: auth.orgId!,
      gateId: gate.id,
      gateName: gate.name,
      individualUserId: individual?.id ?? null,
      name: data.name,
      mobile: data.mobile,
      entryDate: todayIso(),
      entryTime: formatTimeNow(),
      details: data.details,
    },
  });

  res.status(201).json({ entry });
});

entriesRouter.post('/scan-user', async (req, res) => {
  const auth = req.auth!;
  const data = scanUserSchema.parse(req.body);
  if (auth.role === 'GATE_SUBADMIN' && auth.gateId !== data.gateId) {
    throw new HttpError(403, 'You can only scan user passes for your assigned gate');
  }

  const gate = await prisma.gate.findFirst({
    where: {
      id: data.gateId,
      organizationId: auth.orgId!,
    },
  });
  if (!gate) throw new HttpError(404, 'Gate not found');

  const user = await prisma.individualUser.findFirst({
    where: {
      OR: [{ id: data.userQrId }, { mobile: data.userQrId }],
    },
  });
  if (!user) throw new HttpError(404, 'IDYEE user not found');

  const entry = await prisma.entry.create({
    data: {
      organizationId: gate.organizationId,
      gateId: gate.id,
      gateName: gate.name,
      individualUserId: user.id,
      name: user.name,
      mobile: user.mobile,
      entryDate: todayIso(),
      entryTime: formatTimeNow(),
      details: { Location: user.location, 'Check-in Method': 'IDYEE User QR' },
    },
  });

  res.status(201).json({ entry });
});

entriesRouter.get('/:id', async (req, res) => {
  const auth = req.auth!;
  const id = param(req, 'id');
  const entry = await prisma.entry.findFirst({
    where: {
      id,
      organizationId: auth.orgId!,
      ...(auth.role === 'GATE_SUBADMIN' && auth.gateId ? { gateId: auth.gateId } : {}),
    },
  });
  if (!entry) throw new HttpError(404, 'Entry not found');
  res.json({ entry });
});

entriesRouter.post('/:id/exit', async (req, res) => {
  const auth = req.auth!;
  const id = param(req, 'id');
  const entry = await prisma.entry.findFirst({
    where: {
      id,
      organizationId: auth.orgId!,
      ...(auth.role === 'GATE_SUBADMIN' && auth.gateId ? { gateId: auth.gateId } : {}),
    },
  });
  if (!entry) throw new HttpError(404, 'Entry not found');
  if (entry.exitTime) {
    res.json({ entry, alreadyExited: true });
    return;
  }

  const updated = await prisma.entry.update({
    where: { id: entry.id },
    data: { exitTime: formatTimeNow(), exitedAt: new Date() },
  });

  res.json({ entry: updated });
});
