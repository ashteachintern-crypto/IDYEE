import { createApp } from './app';
import { env } from './config/env';
import { bootstrapLiveAdmin } from './lib/bootstrapLiveAdmin';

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
