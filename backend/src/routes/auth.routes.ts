import { Router } from 'express';
import { z } from 'zod';
import { SubAdminKind } from '@prisma/client';
import { env } from '../config/env';
import { prisma } from '../lib/prisma';
import { hashSecret, signToken, verifySecret } from '../lib/auth';
import { generateAdminUserId, generateOtpCode } from '../lib/format';
import { dispatchOtp } from '../lib/otpProvider';
import { requireAuth } from '../middleware/auth';
import { HttpError } from '../middleware/error';

export const authRouter = Router();

const adminRegisterSchema = z.object({
  org: z.string().trim().min(2, 'Organization name is required'),
  type: z.string().trim().min(2).default('College'),
  address: z.string().trim().optional().default(''),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
  contact: z.string().trim().min(2, 'Contact person name is required'),
  mobile: z.string().trim().min(6, 'Mobile number is required'),
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const adminLoginSchema = z.object({
  userId: z.string().trim().min(1, 'Admin User ID is required'),
  password: z.string().min(1, 'Password is required'),
});

const subAdminLoginSchema = z.object({
  loginId: z.string().trim().min(1, 'Login ID is required'),
  password: z.string().min(1, 'Password is required'),
});

const individualLoginSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  mobile: z.string().trim().min(6, 'Mobile number is required'),
  location: z.string().trim().optional().default(''),
});

const otpSendSchema = z.object({
  target: z.string().trim().min(3),
  channel: z.enum(['PHONE', 'EMAIL']).default('PHONE'),
  purpose: z.enum(['REGISTER', 'INDIVIDUAL_LOGIN', 'RECOVERY', 'PROFILE_CHANGE']),
});

const otpVerifySchema = z.object({
  target: z.string().trim().min(3),
  purpose: z.enum(['REGISTER', 'INDIVIDUAL_LOGIN', 'RECOVERY', 'PROFILE_CHANGE']),
  code: z.string().trim().length(6),
});

const recoveryRequestSchema = z.object({
  userId: z.string().trim().min(1),
});

const recoveryResetSchema = z.object({
  userId: z.string().trim().min(1),
  phoneOtp: z.string().trim().length(6),
  emailOtp: z.string().trim().length(6),
  newPassword: z.string().min(6, 'New password must be at least 6 characters'),
});

function publicOrg(org: {
  id: string;
  userId: string;
  org: string;
  type: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  contact: string;
  mobile: string;
  email: string;
  plan: string;
}) {
  return {
    id: org.id,
    userId: org.userId,
    org: org.org,
    type: org.type,
    address: org.address,
    latitude: org.latitude,
    longitude: org.longitude,
    contact: org.contact,
    mobile: org.mobile,
    email: org.email,
    plan: org.plan,
  };
}

authRouter.post('/admin/register', async (req, res) => {
  const data = adminRegisterSchema.parse(req.body);
  const existing = await prisma.organization.findFirst({
    where: { OR: [{ email: data.email.toLowerCase() }, { mobile: data.mobile }] },
  });
  if (existing) {
    throw new HttpError(409, 'An organization with this email or mobile number already exists');
  }

  let userId = generateAdminUserId();
  while (await prisma.organization.findUnique({ where: { userId } })) {
    userId = generateAdminUserId();
  }

  const passwordHash = await hashSecret(data.password);
  const org = await prisma.organization.create({
    data: {
      userId,
      org: data.org,
      type: data.type,
      address: data.address,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      contact: data.contact,
      mobile: data.mobile,
      email: data.email.toLowerCase(),
      passwordHash,
    },
  });

  // Create a starter Gate 1 and welcome notification so the dashboard is immediately usable
  await prisma.$transaction([
    prisma.gate.create({
      data: {
        organizationId: org.id,
        name: 'Gate 1',
        exitEnabled: true,
        fields: ['Mobile No.', 'Company Name'],
        customFields: [],
      },
    }),
    prisma.notification.create({
      data: {
        organizationId: org.id,
        title: 'Welcome to IDYEE',
        body: `Organization ${org.org} registered successfully. Your Admin User ID is ${org.userId}.`,
      },
    }),
  ]);

  const token = signToken({
    sub: org.id,
    role: 'ADMIN',
    orgId: org.id,
    displayName: org.contact,
  });

  res.status(201).json({ token, role: 'ADMIN', admin: publicOrg(org) });
});

authRouter.post('/admin/login', async (req, res) => {
  const data = adminLoginSchema.parse(req.body);
  const org = await prisma.organization.findFirst({
    where: { userId: { equals: data.userId, mode: 'insensitive' } },
  });
  if (!org || !(await verifySecret(data.password, org.passwordHash))) {
    throw new HttpError(401, 'Invalid Admin User ID or Password');
  }

  const token = signToken({
    sub: org.id,
    role: 'ADMIN',
    orgId: org.id,
    displayName: org.contact,
  });

  res.json({ token, role: 'ADMIN', admin: publicOrg(org) });
});

authRouter.post('/subadmin/login', async (req, res) => {
  const data = subAdminLoginSchema.parse(req.body);
  const sub = await prisma.subAdmin.findFirst({
    where: {
      kind: SubAdminKind.GATE,
      isActive: true,
      loginId: { equals: data.loginId, mode: 'insensitive' },
    },
    include: { gate: true },
  });
  if (!sub || !sub.targetGateId || !(await verifySecret(data.password, sub.passwordHash))) {
    throw new HttpError(401, 'Invalid Login ID or Password');
  }

  const token = signToken({
    sub: sub.id,
    role: 'GATE_SUBADMIN',
    orgId: sub.organizationId,
    gateId: sub.targetGateId,
    displayName: sub.gate?.name ?? sub.loginId,
  });

  res.json({
    token,
    role: 'GATE_SUBADMIN',
    subAdmin: {
      id: sub.id,
      kind: 'gate',
      loginId: sub.loginId,
      targetId: sub.targetGateId,
      targetName: sub.gate?.name ?? '',
    },
  });
});

authRouter.post('/event-admin/login', async (req, res) => {
  const data = subAdminLoginSchema.parse(req.body);
  const sub = await prisma.subAdmin.findFirst({
    where: {
      kind: SubAdminKind.EVENT,
      isActive: true,
      loginId: { equals: data.loginId, mode: 'insensitive' },
    },
    include: { event: true },
  });
  if (!sub || !sub.targetEventId || !(await verifySecret(data.password, sub.passwordHash))) {
    throw new HttpError(401, 'Invalid Event Admin Login ID or Password');
  }

  const token = signToken({
    sub: sub.id,
    role: 'EVENT_SUBADMIN',
    orgId: sub.organizationId,
    eventId: sub.targetEventId,
    displayName: sub.event?.name ?? sub.loginId,
  });

  res.json({
    token,
    role: 'EVENT_SUBADMIN',
    subAdmin: {
      id: sub.id,
      kind: 'event',
      loginId: sub.loginId,
      targetId: sub.targetEventId,
      targetName: sub.event?.name ?? '',
    },
  });
});

authRouter.post('/individual/login', async (req, res) => {
  const data = individualLoginSchema.parse(req.body);
  const user = await prisma.individualUser.upsert({
    where: { mobile: data.mobile },
    update: { name: data.name, location: data.location },
    create: {
      name: data.name,
      mobile: data.mobile,
      location: data.location,
      isVerified: true,
    },
  });

  const token = signToken({
    sub: user.id,
    role: 'INDIVIDUAL',
    displayName: user.name,
  });

  res.json({ token, role: 'INDIVIDUAL', user });
});

function normalizeTarget(value: string, channel?: 'PHONE' | 'EMAIL'): string {
  const trimmed = value.trim().toLowerCase();
  return channel === 'PHONE' ? trimmed.replace(/[\s\-()]/g, '') : trimmed;
}

authRouter.post('/otp/send', async (req, res) => {
  const data = otpSendSchema.parse(req.body);
  const target = normalizeTarget(data.target, data.channel);

  // Enforce a 30-second resend cooldown per target + purpose
  const recent = await prisma.otpChallenge.findFirst({
    where: {
      target,
      purpose: data.purpose,
      createdAt: { gt: new Date(Date.now() - 30 * 1000) },
    },
    orderBy: { createdAt: 'desc' },
  });
  if (recent) {
    const waitSec = Math.max(1, Math.ceil((recent.createdAt.getTime() + 30 * 1000 - Date.now()) / 1000));
    throw new HttpError(429, `Please wait ${waitSec}s before requesting another OTP`);
  }

  const code = generateOtpCode();
  const codeHash = await hashSecret(code);
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

  await prisma.otpChallenge.create({
    data: {
      target,
      channel: data.channel,
      purpose: data.purpose,
      codeHash,
      expiresAt,
    },
  });

  const dispatch = await dispatchOtp(target, data.channel, code);

  res.json({
    sent: true,
    expiresInSeconds: 300,
    resendCooldownSeconds: 30,
    channel: data.channel,
    delivery: dispatch.delivery,
    ...(dispatch.devOtp ? { devOtp: dispatch.devOtp } : {}),
  });
});

authRouter.post('/otp/verify', async (req, res) => {
  const data = otpVerifySchema.parse(req.body);
  const normalizedPhone = normalizeTarget(data.target, 'PHONE');
  const normalizedEmail = normalizeTarget(data.target, 'EMAIL');

  const challenge = await prisma.otpChallenge.findFirst({
    where: {
      target: { in: [normalizedPhone, normalizedEmail] },
      purpose: data.purpose,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!challenge || !(await verifySecret(data.code, challenge.codeHash))) {
    throw new HttpError(400, 'Invalid or expired OTP code');
  }

  await prisma.otpChallenge.update({
    where: { id: challenge.id },
    data: { consumedAt: new Date() },
  });

  res.json({ verified: true });
});

authRouter.post('/recovery/request', async (req, res) => {
  const { userId } = recoveryRequestSchema.parse(req.body);
  const org = await prisma.organization.findFirst({
    where: { userId: { equals: userId, mode: 'insensitive' } },
  });
  if (!org) {
    throw new HttpError(404, 'Admin User ID not found');
  }

  const phoneCode = generateOtpCode();
  const emailCode = generateOtpCode();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.$transaction([
    prisma.otpChallenge.create({
      data: {
        target: org.mobile.toLowerCase(),
        channel: 'PHONE',
        purpose: 'RECOVERY',
        codeHash: await hashSecret(phoneCode),
        expiresAt,
      },
    }),
    prisma.otpChallenge.create({
      data: {
        target: org.email.toLowerCase(),
        channel: 'EMAIL',
        purpose: 'RECOVERY',
        codeHash: await hashSecret(emailCode),
        expiresAt,
      },
    }),
  ]);

  res.json({
    sent: true,
    maskedMobile: `${org.mobile.slice(0, 3)}****${org.mobile.slice(-2)}`,
    maskedEmail: org.email.replace(/(.{2}).+(@.+)/, '$1***$2'),
    ...(env.OTP_DEV_MODE ? { devPhoneOtp: phoneCode, devEmailOtp: emailCode } : {}),
  });
});

authRouter.post('/recovery/reset', async (req, res) => {
  const data = recoveryResetSchema.parse(req.body);
  const org = await prisma.organization.findFirst({
    where: { userId: { equals: data.userId, mode: 'insensitive' } },
  });
  if (!org) {
    throw new HttpError(404, 'Admin User ID not found');
  }

  const [phoneChallenge, emailChallenge] = await Promise.all([
    prisma.otpChallenge.findFirst({
      where: {
        target: org.mobile.toLowerCase(),
        channel: 'PHONE',
        purpose: 'RECOVERY',
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.otpChallenge.findFirst({
      where: {
        target: org.email.toLowerCase(),
        channel: 'EMAIL',
        purpose: 'RECOVERY',
        consumedAt: null,
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  if (
    !phoneChallenge ||
    !emailChallenge ||
    !(await verifySecret(data.phoneOtp, phoneChallenge.codeHash)) ||
    !(await verifySecret(data.emailOtp, emailChallenge.codeHash))
  ) {
    throw new HttpError(400, 'Invalid or expired Phone / Email OTP');
  }

  const passwordHash = await hashSecret(data.newPassword);
  await prisma.$transaction([
    prisma.organization.update({ where: { id: org.id }, data: { passwordHash } }),
    prisma.otpChallenge.update({ where: { id: phoneChallenge.id }, data: { consumedAt: new Date() } }),
    prisma.otpChallenge.update({ where: { id: emailChallenge.id }, data: { consumedAt: new Date() } }),
  ]);

  res.json({ reset: true });
});

authRouter.get('/me', requireAuth, async (req, res) => {
  const auth = req.auth!;
  if (auth.role === 'ADMIN') {
    const org = await prisma.organization.findUnique({ where: { id: auth.sub } });
    if (!org) throw new HttpError(404, 'Organization not found');
    res.json({ role: auth.role, admin: publicOrg(org) });
    return;
  }
  if (auth.role === 'INDIVIDUAL') {
    const user = await prisma.individualUser.findUnique({ where: { id: auth.sub } });
    if (!user) throw new HttpError(404, 'User not found');
    res.json({ role: auth.role, user });
    return;
  }
  const sub = await prisma.subAdmin.findUnique({
    where: { id: auth.sub },
    include: { gate: true, event: true },
  });
  if (!sub) throw new HttpError(404, 'Sub-admin not found');
  res.json({
    role: auth.role,
    subAdmin: {
      id: sub.id,
      kind: sub.kind === SubAdminKind.GATE ? 'gate' : 'event',
      loginId: sub.loginId,
      targetId: sub.kind === SubAdminKind.GATE ? sub.targetGateId : sub.targetEventId,
      targetName: sub.kind === SubAdminKind.GATE ? sub.gate?.name ?? '' : sub.event?.name ?? '',
    },
  });
});
