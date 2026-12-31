import express, { type RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { env } from './config/env';
import { bootstrapLiveAdmin } from './lib/bootstrapLiveAdmin';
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

export interface AppOptions {
  beforeApi?: RequestHandler;
}

export function createApp(options: AppOptions = {}) {
  const app = express();
  app.set('trust proxy', 1);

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

  app.get('/', (_req, res) => {
    res.json({ status: 'ok', service: 'idyee-backend', health: '/api/health' });
  });

  app.get('/api/health', async (_req, res) => {
    try {
      await prisma.$queryRaw`SELECT 1`;
      res.json({ status: 'ok', service: 'idyee-backend', database: 'connected', timestamp: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'degraded', service: 'idyee-backend', database: 'disconnected' });
    }
  });

  if (options.beforeApi) {
    app.use('/api', options.beforeApi);
  }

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

let bootstrapPromise: Promise<void> | null = null;

function ensureBootstrapped(): Promise<void> {
  if (env.NODE_ENV !== 'production') {
    return Promise.resolve();
  }
  if (!bootstrapPromise) {
    bootstrapPromise = bootstrapLiveAdmin().catch((error) => {
      bootstrapPromise = null;
      throw error;
    });
  }
  return bootstrapPromise;
}

const app = createApp({
  beforeApi: async (_req, _res, next) => {
    try {
      await ensureBootstrapped();
      next();
    } catch (error) {
      next(error);
    }
  },
});

export default app;
