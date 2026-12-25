import { randomInt } from 'node:crypto';
import { hashSecret } from './auth';
import { prisma } from './prisma';

const LIVE_ADMIN_USER_ID = 'IDY-DEMO01';

export async function bootstrapLiveAdmin(): Promise<void> {
  const password = process.env.IDYEE_DEMO_ADMIN_PASSWORD;
  if (!password || password.length < 8) {
    throw new Error('IDYEE_DEMO_ADMIN_PASSWORD must be configured for production admin bootstrap');
  }
  const passwordHash = await hashSecret(password);
  const matches = await prisma.organization.updateMany({
    where: { userId: { equals: LIVE_ADMIN_USER_ID, mode: 'insensitive' } },
    data: { passwordHash },
  });
  if (matches.count > 0) {
    console.log(`Ensured live admin account ${LIVE_ADMIN_USER_ID}`);
    return;
  }
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const suffix = randomInt(1_000_000_000, 9_999_999_999).toString();
    const email = `live-admin-${suffix}@idyee.app`;
    const mobile = `+91${suffix}`;
    const conflict = await prisma.organization.findFirst({
      where: { OR: [{ email }, { mobile }] },
      select: { id: true },
    });
    if (conflict) continue;
    await prisma.organization.create({
      data: {
        userId: LIVE_ADMIN_USER_ID,
        org: 'IDYEE',
        type: 'Organization',
        contact: 'IDYEE Admin',
        mobile,
        email,
        passwordHash,
        gates: { create: { name: 'Gate 1', exitEnabled: true, fields: [], customFields: [] } },
      },
    });
    console.log(`Provisioned live admin account ${LIVE_ADMIN_USER_ID}`);
    return;
  }
  throw new Error('Could not provision live admin account: unique contact values unavailable');
}
