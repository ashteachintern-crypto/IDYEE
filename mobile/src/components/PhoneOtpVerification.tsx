import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { colors } from '../theme';
import { Icon } from './Icon';
import { Button, Pill } from './UI';

interface PhoneOtpVerificationProps {
  mobile: string;
  purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN';
  verified: boolean;
  onVerifiedChange: (verified: boolean) => void;
  onSendOtp: (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN') => Promise<{ devOtp?: string; resendCooldownSeconds?: number }>;
  onVerifyOtp: (mobile: string, purpose: 'REGISTER' | 'INDIVIDUAL_LOGIN', code: string) => Promise<boolean>;
  onToast: (message: string) => void;
}

export function PhoneOtpVerification({
  mobile,
  purpose,
  verified,
  onVerifiedChange,
  onSendOtp,
  onVerifyOtp,
  onToast,
}: PhoneOtpVerificationProps) {
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState('');
  const [inAppSmsCode, setInAppSmsCode] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [lastMobile, setLastMobile] = useState('');

  // Reset verification state whenever the phone number changes
  useEffect(() => {
    const clean = mobile.trim().replace(/[\s\-()]/g, '');
    if (lastMobile && clean !== lastMobile) {
      setSent(false);
      setCode('');
      setInAppSmsCode(null);
      setCooldown(0);
      if (verified) onVerifiedChange(false);
    }
  }, [mobile, lastMobile, verified, onVerifiedChange]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSend = async () => {
    const clean = mobile.trim().replace(/[\s\-()]/g, '');
    const digits = clean.replace(/\D/g, '');
    if (digits.length < 6) {
      onToast('Enter a valid mobile number first');
      return;
    }
    setSending(true);
    try {
      const res = await onSendOtp(clean, purpose);
      setLastMobile(clean);
      setSent(true);
      setCode('');
      setInAppSmsCode(res.devOtp ?? null);
      setCooldown(res.resendCooldownSeconds ?? 30);
      onToast(res.devOtp ? `OTP sent to ${mobile.trim()} (free in-app SMS)` : `OTP sent to ${mobile.trim()}`);
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Unable to send OTP');
    } finally {
      setSending(false);
    }
  };

  const handleVerify = async () => {
    const cleanCode = code.trim();
    if (cleanCode.length !== 6) {
      onToast('Enter the 6-digit OTP code');
      return;
    }
    setVerifying(true);
    try {
      const clean = mobile.trim().replace(/[\s\-()]/g, '');
      const ok = await onVerifyOtp(clean, purpose, cleanCode);
      if (ok) {
        onVerifiedChange(true);
        setInAppSmsCode(null);
        onToast('Mobile number verified!');
      } else {
        onToast('Invalid or expired OTP code');
      }
    } catch (e) {
      onToast(e instanceof Error ? e.message : 'Invalid or expired OTP code');
    } finally {
      setVerifying(false);
    }
  };

  if (verified) {
    return (
      <View style={styles.verifiedBar}>
        <View style={styles.verifiedLeft}>
          <Icon name="check" size={16} color={colors.emeraldInk} />
          <Text style={styles.verifiedText}>Mobile number verified ({mobile.trim()})</Text>
        </View>
        <Pill label="OTP Verified" tone="green" />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <View style={styles.labelRow}>
          <Icon name="shield" size={14} color={colors.purple} />
          <Text style={styles.label}>Mobile OTP Verification</Text>
        </View>
        <Button
          title={cooldown > 0 ? `Resend (${cooldown}s)` : sent ? 'Resend OTP' : 'Send OTP'}
          small
          variant={sent ? 'secondary' : 'primary'}
          loading={sending}
          disabled={cooldown > 0}
          onPress={() => void handleSend()}
        />
      </View>

      {inAppSmsCode ? (
        <View style={styles.smsBanner}>
          <View style={{ flex: 1 }}>
            <Text style={styles.smsTitle}>IDYEE SMS • Free In-App OTP</Text>
            <Text style={styles.smsBody}>
              Your verification code is <Text style={styles.smsCode}>{inAppSmsCode}</Text> (valid 5 min)
            </Text>
          </View>
          <Pressable
            onPress={() => setCode(inAppSmsCode)}
            style={styles.autofillBtn}
          >
            <Text style={styles.autofillText}>Auto-fill</Text>
          </Pressable>
        </View>
      ) : null}

      {sent ? (
        <View style={styles.otpRow}>
          <TextInput
            value={code}
            onChangeText={(t) => setCode(t.replace(/\D/g, '').slice(0, 6))}
            placeholder="Enter 6-digit OTP"
            placeholderTextColor={colors.subtle}
            keyboardType="number-pad"
            maxLength={6}
            style={styles.otpInput}
          />
          <Button
            title="Verify OTP"
            variant="green"
            small
            icon="check"
            loading={verifying}
            disabled={code.length !== 6}
            onPress={() => void handleVerify()}
          />
        </View>
      ) : (
        <Text style={styles.hint}>
          Tap <Text style={{ fontWeight: '700', color: colors.navy }}>Send OTP</Text> to receive a free 6-digit verification code right here (no paid SMS service used).
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderWidth: 1,
    borderColor: colors.lavenderBorder,
    backgroundColor: colors.lavenderSoft,
    borderRadius: 14,
    padding: 12,
    marginVertical: 6,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  label: {
    fontSize: 12.5,
    fontWeight: '700',
    color: colors.navy,
  },
  smsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.navy,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  smsTitle: {
    fontSize: 10,
    fontWeight: '800',
    color: '#9ef2cf',
    letterSpacing: 0.8,
  },
  smsBody: {
    fontSize: 12.5,
    color: colors.white,
    marginTop: 2,
  },
  smsCode: {
    fontSize: 14.5,
    fontWeight: '900',
    letterSpacing: 2,
    color: '#9ef2cf',
  },
  autofillBtn: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  autofillText: {
    color: colors.white,
    fontSize: 11.5,
    fontWeight: '700',
  },
  otpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  otpInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 3,
    color: colors.navy,
  },
  hint: {
    fontSize: 11.5,
    color: colors.muted,
    lineHeight: 16,
  },
  verifiedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
    backgroundColor: colors.emeraldSoft,
    borderWidth: 1,
    borderColor: '#a7f3d0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginVertical: 6,
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  verifiedText: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.emeraldInk,
  },
});
