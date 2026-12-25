import { env } from './config/env';
import { prisma } from './lib/prisma';
import { bootstrapLiveAdmin } from './lib/bootstrapLiveAdmin';
import { createApp } from './app';

const app = createApp();

async function start() {
  if (env.NODE_ENV === 'production') {
    await prisma.$connect();
    await bootstrapLiveAdmin();
  }

  const server = app.listen(env.PORT, () => {
    console.log(`IDYEE API listening on http://localhost:${env.PORT}`);
  });

  async function shutdown(signal: string) {
    console.log(`Received ${signal}, shutting down...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  }

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void start().catch(async (error: unknown) => {
  console.error('Failed to start IDYEE API:', error);
  await prisma.$disconnect();
  process.exit(1);
});
