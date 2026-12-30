import { z } from 'zod';

import {
  EMAIL_PATTERN,
  MIN_LOGIN_PASSWORD_LENGTH,
  MIN_MOBILE_DIGITS,
  MIN_RESET_PASSWORD_LENGTH,
  OTP_LENGTH,
  SUPER_ADMIN_EMAIL_DOMAINS,
  USN_PATTERN,
} from '@/features/auth/constants/auth.constants';
import { publicEnv } from '@/lib/config/public-env';

// ── API responses ──────────────────────────────────────────────

export const loginApiDataSchema = z.object({
  id: z.string(),
  email: z.string(),
  fullName: z.string(),
  role: z.string(),
  token: z.string(),
  tenantId: z.string(),
  campusName: z.string().nullish(),
  hostelite: z.boolean().nullish(),
  changePasswordRequired: z.boolean().nullish(),
  theme: z.string().nullish(),
});

export const otpDispatchSchema = z.object({
  destination: z.string().nullish(),
  debugOtp: z.string().nullish(),
});

export const resetTokenSchema = z.object({
  resetToken: z.string().min(1),
});

export const appleLoginApiDataSchema = z.object({
  linked: z.boolean(),
  session: loginApiDataSchema.nullable().optional(),
  linkToken: z.string().nullable().optional(),
});

// ── Forms ──────────────────────────────────────────────────────

export function isAllowedCampusEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const atIndex = normalized.lastIndexOf('@');
  if (atIndex <= 0) return false;
  const domain = normalized.slice(atIndex + 1);
  return publicEnv.allowedEmailDomains.includes(domain);
}

export function isSuperAdminEmail(email: string): boolean {
  const clean = email.trim().toLowerCase();
  return clean.includes('superadmin') || SUPER_ADMIN_EMAIL_DOMAINS.some((domain) => clean.endsWith(domain));
}

export const loginFormSchema = z
  .object({
    email: z.string().trim(),
    password: z.string(),
    rememberMe: z.boolean(),
    isSuperAdmin: z.boolean(),
  })
  .superRefine((values, ctx) => {
    const domain = publicEnv.emailDomain.toLowerCase();
    const email = values.email.toLowerCase();
    const emailIssue = (message: string) => ctx.addIssue({ code: 'custom', path: ['email'], message });

    if (!email) {
      emailIssue(values.isSuperAdmin ? 'Admin email is required' : 'College email or USN is required');
    } else if (values.isSuperAdmin) {
      if (!EMAIL_PATTERN.test(email)) emailIssue('Enter a valid admin email address');
    } else if (email.includes('@')) {
      if (!isAllowedCampusEmail(email)) {
        emailIssue(`Use your college email ending with @${domain}`);
      }
    } else if (!USN_PATTERN.test(email)) {
      emailIssue('Enter your college email or alumni USN');
    }

    if (!values.password) {
      ctx.addIssue({ code: 'custom', path: ['password'], message: 'Password is required' });
    } else if (values.password.length < MIN_LOGIN_PASSWORD_LENGTH) {
      ctx.addIssue({
        code: 'custom',
        path: ['password'],
        message: `Password must be at least ${MIN_LOGIN_PASSWORD_LENGTH} characters`,
      });
    }
  });

const mobileSchema = (message: string) =>
  z.string().refine((value) => value.replace(/\D/g, '').length >= MIN_MOBILE_DIGITS, message);

export const alumniClaimFormSchema = z.object({
  usn: z.string().trim().regex(USN_PATTERN, 'Enter the USN from your college record'),
  mobile: mobileSchema('Enter the mobile number an admin should verify'),
});

export const alumniOtpRequestFormSchema = z.object({
  usn: z.string().trim().regex(USN_PATTERN, 'Enter your valid alumni USN'),
  mobile: mobileSchema(`Enter your verified ${MIN_MOBILE_DIGITS}-digit mobile number`),
});

export const alumniActivationFormSchema = alumniOtpRequestFormSchema.extend({
  otp: z.string().trim().min(1, `Please enter the ${OTP_LENGTH}-digit verification code`),
  password: z
    .string()
    .min(MIN_LOGIN_PASSWORD_LENGTH, `Password must be at least ${MIN_LOGIN_PASSWORD_LENGTH} characters`),
});

export const forgotPasswordIdentifierSchema = z
  .string()
  .trim()
  .min(1, 'Please enter your USN or college email')
  .refine(
    (value) => value.includes('@') || USN_PATTERN.test(value),
    'Please enter a valid USN (e.g. 1NT22AD015) or college email',
  );

export const otpCodeSchema = z
  .string()
  .trim()
  .length(OTP_LENGTH, `Please enter the ${OTP_LENGTH}-digit verification code`);

export const newPasswordFormSchema = z
  .object({
    password: z
      .string()
      .min(MIN_RESET_PASSWORD_LENGTH, `Password must be at least ${MIN_RESET_PASSWORD_LENGTH} characters long`),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const appleLinkEmailSchema = z
  .string()
  .trim()
  .min(1, 'College email is required')
  .refine((value) => EMAIL_PATTERN.test(value), 'Enter a valid college email address')
  .refine(
    (value) => isAllowedCampusEmail(value),
    'Only @nmit.ac.in or @nitte.edu.in college emails are allowed',
  );

// ── Route params ───────────────────────────────────────────────

export const loginRouteParamsSchema = z.object({
  ref: z.string().optional().catch(undefined),
  openReferral: z.string().optional().catch(undefined),
});
