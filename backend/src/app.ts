import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env';
import { prisma } from './lib/prisma';
import { errorHandler, notFoundHandler } from './middleware/error';
import { authRouter } from './routes/auth.routes';
import { adminRouter } from './routes/admin.routes';
import { gatesRouter } from './routes/gates.routes';
import { entriesRouter } from './routes/entries.routes';
import { subAdminsRouter } from './routes/subadmins.routes';
import { eventsRouter } from './routes/events.routes';
import { individualRouter } from './routes/individual.routes';
import { supportRouter } from './routes/support.routes';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '8mb' }));

  const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 120,
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use('/api', limiter);

  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', service: 'idyee-backend', database: 'connected', timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'degraded', service: 'idyee-backend', database: 'disconnected' });
    }
  });

  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/gates', gatesRouter);
  app.use('/api/entries', entriesRouter);
  app.use('/api/subadmins', subAdminsRouter);
  app.use('/api/events', eventsRouter);
  app.use('/api/individual', individualRouter);
  app.use('/api/support', supportRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
