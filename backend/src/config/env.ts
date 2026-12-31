import 'dotenv/config';
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters').default('idyee-local-dev-secret-change-in-production'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  CORS_ORIGIN: z.string().default('*'),
  OTP_DEV_MODE: z
    .string()
    .optional()
    .transform((v) => v === undefined || v.toLowerCase() === 'true' || v === '1'),
});

const parsed = envSchema.safeParse({
  ...process.env,
  DATABASE_URL:
    process.env.DATABASE_URL ??
    process.env.DATABASE_URL_POOLED ??
    process.env.POSTGRES_URL ??
    (process.env.NODE_ENV === 'production'
      ? undefined
      : 'postgresql://idyee:idyee_dev_password@localhost:5432/idyee_db?schema=public'),
});

if (!parsed.success) {
  const errors = parsed.error.flatten().fieldErrors;
  console.error('Invalid environment configuration:', errors);
  throw new Error(`Invalid environment configuration: ${JSON.stringify(errors)}`);
}

export const env = parsed.data;
