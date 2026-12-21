import bcrypt from 'bcryptjs';
import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '../config/env';

export type AuthRole = 'ADMIN' | 'GATE_SUBADMIN' | 'EVENT_SUBADMIN' | 'INDIVIDUAL';

export interface AuthPayload {
  sub: string;
  role: AuthRole;
  orgId?: string;
  gateId?: string;
  eventId?: string;
  displayName?: string;
}

const SALT_ROUNDS = 10;

export async function hashSecret(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export async function verifySecret(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function signToken(payload: AuthPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
  };
  return jwt.sign(payload, env.JWT_SECRET, options);
}

export function verifyToken(token: string): AuthPayload {
  const decoded = jwt.verify(token, env.JWT_SECRET);
  if (typeof decoded === 'string' || !decoded || typeof decoded.sub !== 'string') {
    throw new Error('Invalid token payload');
  }
  return decoded as unknown as AuthPayload;
}
