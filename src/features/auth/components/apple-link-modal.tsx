import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useMemo, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Input } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ALLOWED_GOOGLE_DOMAINS_HINT, OTP_LENGTH, OTP_RESEND_COOLDOWN_SECONDS } from '@/features/auth/constants/auth.constants';
import { appleLinkEmailSchema, otpCodeSchema } from '@/features/auth/schemas/auth.schema';
import type { OtpDispatch } from '@/features/auth/types/auth.types';
import { errorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme } from '@/theme/app-theme';

type AppleLinkModalProps = {
  visible: boolean;
  isSubmitting: boolean;
  onRequestOtp: (collegeEmail: string) => Promise<OtpDispatch>;
  onVerifyOtp: (collegeEmail: string, otp: string) => Promise<void>;
  onClose: () => void;
};

const COUNTDOWN_TICK_MS = 1000;

export function AppleLinkModal({
  visible,
  isSubmitting,
  onRequestOtp,
  onVerifyOtp,
  onClose,
}: AppleLinkModalProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  const [step, setStep] = useState<'email' | 'otp'>('email');
  const [collegeEmail, setCollegeEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [debugOtp, setDebugOtp] = useState<string | null>(null);
  const [destination, setDestination] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const resetForm = () => {
    setStep('email');
    setCollegeEmail('');
    setOtp('');
    setDebugOtp(null);
    setDestination(null);
    setError(null);
    setCooldown(0);
  };

  const handleRequestClose = () => {
    resetForm();
    onClose();
  };

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, COUNTDOWN_TICK_MS);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setError(null);
    const parsed = appleLinkEmailSchema.safeParse(collegeEmail);
    if (!parsed.success) {
      setError(firstIssueMessage(parsed.error));
      return;
    }

    try {
      const dispatch = await onRequestOtp(parsed.data);
      setDestination(dispatch.destination ?? parsed.data);
      if (dispatch.debugOtp) {
        setDebugOtp(dispatch.debugOtp);
        setOtp(dispatch.debugOtp);
      } else {
        setDebugOtp(null);
      }
      setCooldown(OTP_RESEND_COOLDOWN_SECONDS);
      setStep('otp');
    } catch (err) {
      setError(errorMessage(err, 'Could not send the verification code'));
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    const parsedOtp = otpCodeSchema.safeParse(otp);
    if (!parsedOtp.success) {
      setError(firstIssueMessage(parsedOtp.error));
      return;
    }

    try {
      await onVerifyOtp(collegeEmail.trim().toLowerCase(), parsedOtp.data);
    } catch (err) {
      setError(errorMessage(err, 'Invalid or expired verification code'));
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleRequestClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <View style={styles.iconBadge}>
              <Ionicons name="logo-apple" size={20} color={Colors.text.primary} />
            </View>
            <Pressable
              onPress={handleRequestClose}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="Close Apple account linking">
              <Ionicons name="close" size={22} color={Colors.text.secondary} />
            </Pressable>
          </View>

          <Text style={styles.title}>Link Your College Email</Text>
          <Text style={styles.subtitle}>
            {step === 'email'
              ? `Verify your ${ALLOWED_GOOGLE_DOMAINS_HINT} email once so future Apple Sign-In taps log you straight in.`
              : `Enter the ${OTP_LENGTH}-digit code sent to ${destination ?? collegeEmail}.`}
          </Text>

          {error && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {debugOtp && step === 'otp' && (
            <View style={styles.debugBox}>
              <Text style={styles.debugText}>Dev verification code: {debugOtp}</Text>
            </View>
          )}

          {step === 'email' ? (
            <>
              <Input
                label="College Email"
                placeholder="1nt22ad015@nmit.ac.in or name@nitte.edu.in"
                leftIcon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={collegeEmail}
                onChangeText={(value) => {
                  setCollegeEmail(value);
                  if (error) setError(null);
                }}
              />
              <Button
                title="Send Verification Code"
                loading={isSubmitting}
                onPress={handleSendOtp}
                style={styles.primaryBtn}
              />
            </>
          ) : (
            <>
              <Input
                label={`${OTP_LENGTH}-Digit Verification Code`}
                placeholder="123456"
                leftIcon="key-outline"
                keyboardType="number-pad"
                maxLength={OTP_LENGTH}
                value={otp}
                onChangeText={(value) => {
                  setOtp(value);
                  if (error) setError(null);
                }}
              />
              <Button
                title="Verify & Link Apple ID"
                loading={isSubmitting}
                onPress={handleVerifyOtp}
                style={styles.primaryBtn}
              />
              <View style={styles.footerActions}>
                <Pressable
                  onPress={() => {
                    setStep('email');
                    setError(null);
                  }}>
                  <Text style={styles.linkAction}>Change email</Text>
                </Pressable>
                <Pressable disabled={cooldown > 0 || isSubmitting} onPress={handleSendOtp}>
                  <Text style={[styles.linkAction, cooldown > 0 && styles.linkDisabled]}>
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(2, 6, 23, 0.78)',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    sheet: {
      backgroundColor: isDark ? Colors.background.elevated : Colors.background.surface,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      padding: 22,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 14,
    },
    iconBadge: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 19,
      color: Colors.text.primary,
      marginBottom: 6,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      lineHeight: 19,
      color: Colors.text.secondary,
      marginBottom: 18,
    },
    errorBox: {
      backgroundColor: Colors.status.errorBackground,
      borderWidth: 1,
      borderColor: Colors.status.error,
      borderRadius: 10,
      paddingVertical: 9,
      paddingHorizontal: 12,
      marginBottom: 14,
    },
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.error,
      textAlign: 'center',
    },
    debugBox: {
      backgroundColor: 'rgba(56, 189, 248, 0.12)',
      borderWidth: 1,
      borderColor: 'rgba(56, 189, 248, 0.35)',
      borderRadius: 10,
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: 14,
    },
    debugText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.primary.cyan,
      textAlign: 'center',
    },
    primaryBtn: {
      marginTop: 4,
    },
    footerActions: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 14,
    },
    linkAction: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.primary.cyan,
    },
    linkDisabled: {
      color: Colors.text.tertiary,
    },
  });
}
