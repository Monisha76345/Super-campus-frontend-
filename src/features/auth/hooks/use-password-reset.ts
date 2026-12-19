import { authApi } from '@/features/auth/api/auth-api';
import type { OtpDispatch, UserSession } from '@/features/auth/types/auth.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

type UsePasswordResetReturn = {
  requestOtp: Mutation<[string], OtpDispatch>;
  verifyOtp: Mutation<[string, string], string>;
  resetPassword: Mutation<[string, string], UserSession>;
  isPending: boolean;
};

/** Forgot-password flow: request OTP → verify → set a new password. */
export function usePasswordReset(): UsePasswordResetReturn {
  const requestOtp = useMutation(
    authApi.requestForgotPasswordOtp,
    'Failed to send verification code. Please check your USN or email.',
  );
  const verifyOtp = useMutation(authApi.verifyForgotPasswordOtp, 'Invalid or expired verification code');
  const resetPassword = useMutation(authApi.resetPassword, 'Failed to reset password. Please try again.');

  return {
    requestOtp,
    verifyOtp,
    resetPassword,
    isPending: requestOtp.isPending || verifyOtp.isPending || resetPassword.isPending,
  };
}
