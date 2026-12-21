import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { buildGateQrPayload } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError, param } from '../middleware/error';

export const gatesRouter = Router();

gatesRouter.use(requireAuth, requireRole('ADMIN', 'GATE_SUBADMIN'));

const createGateSchema = z.object({
  name: z.string().trim().min(1, 'Gate name is required').max(80),
});

const updateTableSchema = z.object({
  fields: z.array(z.string().trim().min(1)).default([]),
  customFields: z.array(z.string().trim().min(1)).default([]),
  exitEnabled: z.boolean().default(false),
});

gatesRouter.get('/', async (req, res) => {
  const auth = req.auth!;
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const gates = await prisma.gate.findMany({
    where: {
      organizationId: auth.orgId!,
      ...(auth.role === 'GATE_SUBADMIN' && auth.gateId ? { id: auth.gateId } : {}),
      ...(search ? { name: { contains: search, mode: 'insensitive' } } : {}),
    },
    orderBy: { createdAt: 'asc' },
    include: {
      subAdmin: { select: { id: true, loginId: true, isActive: true } },
    },
  });

  res.json({ gates });
});

gatesRouter.post('/', requireRole('ADMIN'), async (req, res) => {
  const { name } = createGateSchema.parse(req.body);
  const orgId = req.auth!.orgId!;

  const duplicate = await prisma.gate.findFirst({
    where: { organizationId: orgId, name: { equals: name, mode: 'insensitive' } },
  });
  if (duplicate) {
    throw new HttpError(409, 'This gate name is already registered. Please choose a different name.');
  }

  const gate = await prisma.gate.create({
    data: {
      organizationId: orgId,
      name,
      exitEnabled: false,
      fields: [],
      customFields: [],
    },
  });

  res.status(201).json({ gate });
});

gatesRouter.get('/:id', async (req, res) => {
  const auth = req.auth!;
  const gateId = param(req, 'id');
  if (auth.role === 'GATE_SUBADMIN' && auth.gateId !== gateId) {
    throw new HttpError(403, 'You can only access your assigned gate');
  }

  const gate = await prisma.gate.findFirst({
    where: { id: gateId, organizationId: auth.orgId! },
    include: { subAdmin: { select: { id: true, loginId: true, isActive: true } } },
  });
  if (!gate) throw new HttpError(404, 'Gate not found');

  res.json({ gate });
});

gatesRouter.put('/:id/table', async (req, res) => {
  const auth = req.auth!;
  const gateId = param(req, 'id');
  if (auth.role === 'GATE_SUBADMIN' && auth.gateId !== gateId) {
    throw new HttpError(403, 'You can only modify your assigned gate');
  }

  const data = updateTableSchema.parse(req.body);
  const existing = await prisma.gate.findFirst({
    where: { id: gateId, organizationId: auth.orgId! },
  });
  if (!existing) throw new HttpError(404, 'Gate not found');

  const uniqueFields = Array.from(new Set(data.fields));
  const uniqueCustom = Array.from(new Set(data.customFields));

  const gate = await prisma.gate.update({
    where: { id: gateId },
    data: {
      fields: uniqueFields,
      customFields: uniqueCustom,
      exitEnabled: data.exitEnabled,
    },
  });

  res.json({ gate });
});

gatesRouter.get('/:id/qr', async (req, res) => {
  const auth = req.auth!;
  const gateId = param(req, 'id');
  if (auth.role === 'GATE_SUBADMIN' && auth.gateId !== gateId) {
    throw new HttpError(403, 'You can only access QR for your assigned gate');
  }

  const gate = await prisma.gate.findFirst({
    where: { id: gateId, organizationId: auth.orgId! },
  });
  if (!gate) throw new HttpError(404, 'Gate not found');

  const type = req.query.type === 'browser' ? 'browser' : 'app';
  res.json({
    gateId: gate.id,
    gateName: gate.name,
    type,
    payload: buildGateQrPayload(gate.id, gate.organizationId, type),
  });
});

gatesRouter.delete('/:id', requireRole('ADMIN'), async (req, res) => {
  const gateId = param(req, 'id');
  const existing = await prisma.gate.findFirst({
    where: { id: gateId, organizationId: req.auth!.orgId! },
  });
  if (!existing) throw new HttpError(404, 'Gate not found');

  await prisma.gate.delete({ where: { id: gateId } });
  res.json({ deleted: true });
});
