import { env } from '../config/env';

export interface OtpDispatchResult {
  delivery: 'IN_APP_FREE' | 'EXTERNAL_SMS';
  devOtp?: string;
}

/**
 * Free zero-cost OTP dispatcher.
 * Defaults to IN_APP_FREE (zero paid SMS gateway required) so users receive
 * their 6-digit OTP directly inside the app while keeping full server-side
 * hashing, expiry, cooldown, and single-use verification in PostgreSQL.
 *
 * To plug in an external SMS gateway later (e.g. MSG91 / Fast2SMS / Twilio),
 * check process.env.SMS_PROVIDER here without changing any frontend screen.
 */
export async function dispatchOtp(
  target: string,
  channel: 'PHONE' | 'EMAIL',
  code: string,
): Promise<OtpDispatchResult> {
  const provider = (process.env.SMS_PROVIDER || 'free').toLowerCase();

  if (provider === 'free' || env.OTP_DEV_MODE) {
    if (env.NODE_ENV !== 'test') {
      console.log(`[IDYEE FREE OTP] ${channel} -> ${target}: ${code} (valid 5 min)`);
    }
    return {
      delivery: 'IN_APP_FREE',
      devOtp: code,
    };
  }

  throw new Error(
    `SMS_PROVIDER="${provider}" is not configured. Set SMS_PROVIDER=free or implement your SMS provider inside src/lib/otpProvider.ts.`,
  );
}
