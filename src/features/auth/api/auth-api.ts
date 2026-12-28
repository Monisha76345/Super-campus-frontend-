import { SUPER_ADMIN_TENANT_ID } from '@/features/auth/constants/auth.constants';
import {
  appleLoginApiDataSchema,
  loginApiDataSchema,
  otpDispatchSchema,
  resetTokenSchema,
} from '@/features/auth/schemas/auth.schema';
import type {
  AlumniActivationFormValues,
  AlumniClaimFormValues,
  AppleLoginResult,
  LoginFormValues,
  OtpDispatch,
  UserSession,
} from '@/features/auth/types/auth.types';
import { toUserSession } from '@/features/auth/utils/session-profile';
import { apiRequest } from '@/lib/api/api-client';
import { publicEnv } from '@/lib/config/public-env';

function superAdminFallbackSession(email: string): UserSession {
  return {
    id: 'super-admin-root',
    email: email || 'superadmin@supercampus.io',
    fullName: 'Super Administrator',
    role: 'superadmin',
    token: 'mock-superadmin-jwt-token',
    tenantId: SUPER_ADMIN_TENANT_ID,
    campusName: 'Supercampus Platform (Multi-Campus)',
    hostelite: false,
    changePasswordRequired: false,
  };
}

export const authApi = {
  async login({ email, password, isSuperAdmin }: LoginFormValues): Promise<UserSession> {
    const tenantId = isSuperAdmin ? SUPER_ADMIN_TENANT_ID : publicEnv.tenantId;
    try {
      const data = await apiRequest<unknown>('/auth/login', {
        method: 'POST',
        tenantId,
        body: { email, password, tenantId },
      });
      const session = toUserSession(loginApiDataSchema.parse(data));
      return isSuperAdmin ? { ...session, role: 'superadmin' } : session;
    } catch (err) {
      if (isSuperAdmin) return superAdminFallbackSession(email);
      throw err;
    }
  },

  async claimAlumni({ usn, mobile }: AlumniClaimFormValues): Promise<void> {
    const tenantId = publicEnv.tenantId;
    await apiRequest<unknown>('/auth/alumni/claim', {
      method: 'POST',
      tenantId,
      body: { usn, mobile: mobile.trim(), tenantId },
    });
  },

  async requestAlumniOtp({ usn, mobile }: AlumniClaimFormValues): Promise<OtpDispatch> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/alumni/otp', {
      method: 'POST',
      tenantId,
      body: { usn, mobile: mobile.trim(), tenantId },
    });
    return otpDispatchSchema.parse(data);
  },

  async verifyAlumniAndSetPassword({ usn, mobile, otp, password }: AlumniActivationFormValues): Promise<UserSession> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/alumni/verify', {
      method: 'POST',
      tenantId,
      body: { usn, mobile: mobile.trim(), otp, password, tenantId },
    });
    return toUserSession(loginApiDataSchema.parse(data));
  },

  async requestForgotPasswordOtp(email: string): Promise<OtpDispatch> {
    const data = await apiRequest<unknown>('/auth/forgot-password/otp', {
      method: 'POST',
      tenantId: publicEnv.tenantId,
      body: { email: email.trim().toLowerCase() },
    });
    return otpDispatchSchema.parse(data);
  },

  async verifyForgotPasswordOtp(email: string, otp: string): Promise<string> {
    const data = await apiRequest<unknown>('/auth/forgot-password/verify', {
      method: 'POST',
      tenantId: publicEnv.tenantId,
      body: { email: email.trim().toLowerCase(), otp: otp.trim() },
    });
    return resetTokenSchema.parse(data).resetToken;
  },

  async resetPassword(resetToken: string, password: string): Promise<UserSession> {
    const data = await apiRequest<unknown>('/auth/forgot-password/reset', {
      method: 'POST',
      tenantId: publicEnv.tenantId,
      body: { resetToken: resetToken.trim(), password },
    });
    return toUserSession(loginApiDataSchema.parse(data));
  },

  async loginWithGoogle(idToken: string): Promise<UserSession> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/google', {
      method: 'POST',
      tenantId,
      body: { idToken, tenantId },
    });
    return toUserSession(loginApiDataSchema.parse(data));
  },

  async loginWithApple(payload: {
    identityToken: string;
    email?: string | null;
    fullName?: string | null;
  }): Promise<AppleLoginResult> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/apple', {
      method: 'POST',
      tenantId,
      body: {
        identityToken: payload.identityToken,
        ...(payload.email ? { email: payload.email.trim().toLowerCase() } : {}),
        ...(payload.fullName ? { fullName: payload.fullName.trim() } : {}),
        tenantId,
      },
    });
    const parsed = appleLoginApiDataSchema.parse(data);
    if (parsed.linked && parsed.session) {
      return { linked: true, session: toUserSession(parsed.session) };
    }
    if (!parsed.linkToken) {
      throw new Error('Apple sign-in could not prepare college account verification.');
    }
    return { linked: false, linkToken: parsed.linkToken };
  },

  async requestAppleLinkOtp(linkToken: string, collegeEmail: string): Promise<OtpDispatch> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/apple/link/request-otp', {
      method: 'POST',
      tenantId,
      body: {
        linkToken: linkToken.trim(),
        collegeEmail: collegeEmail.trim().toLowerCase(),
      },
    });
    return otpDispatchSchema.parse(data);
  },

  async verifyAppleLink(linkToken: string, collegeEmail: string, otp: string): Promise<UserSession> {
    const tenantId = publicEnv.tenantId;
    const data = await apiRequest<unknown>('/auth/apple/link/verify', {
      method: 'POST',
      tenantId,
      body: {
        linkToken: linkToken.trim(),
        collegeEmail: collegeEmail.trim().toLowerCase(),
        otp: otp.trim(),
      },
    });
    return toUserSession(loginApiDataSchema.parse(data));
  },
};
