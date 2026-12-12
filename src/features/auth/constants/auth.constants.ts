import { AccountRole } from '../enum/auth.enums';

/** Demo / fallback identities — keep out of UI and API call sites. */
export const SUPERADMIN_FALLBACK_EMAIL = 'superadmin@supercampus.io';
export const CAMPUS_EMAIL_SUFFIX = '@supercampus.io';

export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const ACCOUNT_ROLES: AccountRole[] = Object.values(AccountRole);

export const ROLE_LABEL: Record<AccountRole, string> = {
  [AccountRole.Student]: 'Student',
  [AccountRole.Faculty]: 'Faculty',
  [AccountRole.Admin]: 'Super Admin',
  [AccountRole.Alumni]: 'Alumni',
  [AccountRole.Warden]: 'Hostel Warden',
  [AccountRole.Superadmin]: 'Super Admin',
};
