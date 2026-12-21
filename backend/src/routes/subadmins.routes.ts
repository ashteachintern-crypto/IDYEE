import { Router } from 'express';
import { z } from 'zod';
import { SubAdminKind } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { hashSecret } from '../lib/auth';
import { generateSubAdminLoginId } from '../lib/format';
import { requireAuth, requireRole } from '../middleware/auth';
import { HttpError } from '../middleware/error';

export const subAdminsRouter = Router();

subAdminsRouter.use(requireAuth, requireRole('ADMIN'));

const upsertSubAdminSchema = z.object({
  kind: z.enum(['gate', 'event']),
  targetId: z.string().trim().min(1),
  loginId: z.string().trim().min(3, 'Login ID must be at least 3 characters').max(40),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

subAdminsRouter.get('/', async (req, res) => {
  const orgId = req.auth!.orgId!;
  const [gates, events, subAdmins] = await Promise.all([
    prisma.gate.findMany({ where: { organizationId: orgId }, orderBy: { createdAt: 'asc' } }),
    prisma.event.findMany({ where: { organizationId: orgId }, orderBy: { createdAt: 'desc' } }),
    prisma.subAdmin.findMany({
      where: { organizationId: orgId },
      select: {
        id: true,
        kind: true,
        loginId: true,
        targetGateId: true,
        targetEventId: true,
        isActive: true,
        updatedAt: true,
      },
    }),
  ]);

  const items = [
    ...gates.map((g) => {
      const sub = subAdmins.find((s) => s.kind === SubAdminKind.GATE && s.targetGateId === g.id);
      return {
        kind: 'gate' as const,
        targetId: g.id,
        name: g.name,
        hasLogin: Boolean(sub),
        loginId: sub?.loginId ?? null,
        suggestedLoginId: sub?.loginId ?? generateSubAdminLoginId('GATE', g.name),
      };
    }),
    ...events.map((e) => {
      const sub = subAdmins.find((s) => s.kind === SubAdminKind.EVENT && s.targetEventId === e.id);
      return {
        kind: 'event' as const,
        targetId: e.id,
        name: e.name,
        hasLogin: Boolean(sub),
        loginId: sub?.loginId ?? null,
        suggestedLoginId: sub?.loginId ?? generateSubAdminLoginId('EVENT', e.name),
      };
    }),
  ];

  res.json({ items });
});

subAdminsRouter.put('/', async (req, res) => {
  const data = upsertSubAdminSchema.parse(req.body);
  const orgId = req.auth!.orgId!;
  const prismaKind = data.kind === 'gate' ? SubAdminKind.GATE : SubAdminKind.EVENT;

  if (data.kind === 'gate') {
    const gate = await prisma.gate.findFirst({ where: { id: data.targetId, organizationId: orgId } });
    if (!gate) throw new HttpError(404, 'Gate not found');
  } else {
    const event = await prisma.event.findFirst({ where: { id: data.targetId, organizationId: orgId } });
    if (!event) throw new HttpError(404, 'Event not found');
  }

  const existing = await prisma.subAdmin.findFirst({
    where:
      data.kind === 'gate'
        ? { organizationId: orgId, kind: SubAdminKind.GATE, targetGateId: data.targetId }
        : { organizationId: orgId, kind: SubAdminKind.EVENT, targetEventId: data.targetId },
  });

  const collision = await prisma.subAdmin.findFirst({
    where: {
      loginId: { equals: data.loginId, mode: 'insensitive' },
      ...(existing ? { NOT: { id: existing.id } } : {}),
    },
  });
  if (collision) {
    throw new HttpError(409, 'This Login ID is already taken');
  }

  const passwordHash = await hashSecret(data.password);

  const saved = existing
    ? await prisma.subAdmin.update({
        where: { id: existing.id },
        data: { loginId: data.loginId, passwordHash, isActive: true },
        select: { id: true, kind: true, loginId: true, targetGateId: true, targetEventId: true },
      })
    : await prisma.subAdmin.create({
        data: {
          organizationId: orgId,
          kind: prismaKind,
          loginId: data.loginId,
          passwordHash,
          targetGateId: data.kind === 'gate' ? data.targetId : null,
          targetEventId: data.kind === 'event' ? data.targetId : null,
        },
        select: { id: true, kind: true, loginId: true, targetGateId: true, targetEventId: true },
      });

  res.json({ subAdmin: saved });
});
