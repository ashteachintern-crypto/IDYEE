import { randomInt } from 'node:crypto';
import { hashSecret } from './auth';
import { prisma } from './prisma';

const LIVE_ADMIN_USER_ID = 'idyee@2026';
const LIVE_ADMIN_PASSWORD = 'idyee@2026';

export async function bootstrapLiveAdmin(): Promise<void> {
  const passwordHash = await hashSecret(LIVE_ADMIN_PASSWORD);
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

    await prisma.organization.upsert({
      where: { userId: LIVE_ADMIN_USER_ID },
      update: { passwordHash },
      create: {
        userId: LIVE_ADMIN_USER_ID,
        org: 'IDYEE',
        type: 'Organization',
        contact: 'IDYEE Admin',
        mobile,
        email,
        passwordHash,
        gates: {
          create: {
            name: 'Gate 1',
            exitEnabled: true,
            fields: [],
            customFields: [],
          },
        },
      },
    });

    console.log(`Provisioned live admin account ${LIVE_ADMIN_USER_ID}`);
    return;
  }

  throw new Error('Could not provision the live admin account because unique contact values were unavailable');
}
