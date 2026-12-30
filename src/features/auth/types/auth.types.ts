import type { z } from 'zod';

import type { ACCOUNT_ROLES, THEME_PREFERENCES } from '@/features/auth/constants/auth.constants';
import type {
  alumniActivationFormSchema,
  alumniClaimFormSchema,
  appleLoginApiDataSchema,
  loginApiDataSchema,
  loginFormSchema,
  otpDispatchSchema,
} from '@/features/auth/schemas/auth.schema';

export type AccountRole = (typeof ACCOUNT_ROLES)[number];
export type ThemePreference = (typeof THEME_PREFERENCES)[number];
export type SocialProvider = 'google' | 'apple';

export type LoginApiData = z.infer<typeof loginApiDataSchema>;
export type AppleLoginApiData = z.infer<typeof appleLoginApiDataSchema>;
export type OtpDispatch = z.infer<typeof otpDispatchSchema>;

export type AppleLoginResult =
  | { linked: true; session: UserSession }
  | { linked: false; linkToken: string };

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type LoginFormErrors = Partial<Record<'email' | 'password', string>>;
export type AlumniClaimFormValues = z.infer<typeof alumniClaimFormSchema>;
export type AlumniActivationFormValues = z.infer<typeof alumniActivationFormSchema>;

/** Signed-in account kept in secure storage. */
export type UserSession = {
  id: string;
  email: string;
  fullName: string;
  role: AccountRole;
  token: string;
  tenantId: string;
  campusName: string;
  hostelite: boolean;
  changePasswordRequired: boolean;
  theme?: ThemePreference;
  lastLoginAt?: number;
  lastActiveAt?: number;
};
