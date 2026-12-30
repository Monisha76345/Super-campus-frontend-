export const USN_PATTERN = /^[a-zA-Z0-9]{5,32}$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_LOGIN_PASSWORD_LENGTH = 6;
export const MIN_RESET_PASSWORD_LENGTH = 8;
export const MIN_MOBILE_DIGITS = 10;
export const OTP_LENGTH = 6;
export const OTP_RESEND_COOLDOWN_SECONDS = 45;

/** Tenant id the API uses for platform-wide super admins. */
export const SUPER_ADMIN_TENANT_ID = 'all';
export const SUPER_ADMIN_EMAIL_DOMAINS = ['@supercampus.io', '@supercampus.edu'] as const;

/** 7 days: sessions idle longer than this are signed out. */
export const SESSION_IDLE_LIMIT_MS = 7 * 24 * 60 * 60 * 1000;

export const ACCOUNT_ROLES = ['student', 'faculty', 'alumni', 'warden', 'superadmin', 'admin'] as const;
export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;
export const ALLOWED_GOOGLE_DOMAINS_HINT = '@nmit.ac.in or @nitte.edu.in';
