import { ACCOUNT_ROLES, THEME_PREFERENCES } from '@/features/auth/constants/auth.constants';
import type { AccountRole, LoginApiData, ThemePreference, UserSession } from '@/features/auth/types/auth.types';
import { ApiError } from '@/lib/api/api-error';

const DEFAULT_THEME: ThemePreference = 'dark';

const ROLE_LABEL: Record<AccountRole, string> = {
  student: 'Student',
  faculty: 'Faculty',
  admin: 'Super Admin',
  alumni: 'Alumni',
  warden: 'Hostel Warden',
  superadmin: 'Super Admin',
};

function isAccountRole(value: string): value is AccountRole {
  return (ACCOUNT_ROLES as readonly string[]).includes(value);
}

function isThemePreference(value: string | null | undefined): value is ThemePreference {
  return (THEME_PREFERENCES as readonly (string | null | undefined)[]).includes(value);
}

export function toUserSession(data: LoginApiData): UserSession {
  const normalized = data.role.trim().toLowerCase();
  const role = normalized === 'super_admin' ? 'superadmin' : normalized;
  if (!isAccountRole(role)) {
    throw new ApiError('This account role is not supported', 0);
  }
  return {
    id: data.id,
    email: data.email,
    fullName: data.fullName,
    role,
    token: data.token,
    tenantId: data.tenantId,
    campusName: data.campusName ?? '',
    hostelite: Boolean(data.hostelite),
    changePasswordRequired: Boolean(data.changePasswordRequired),
    theme: isThemePreference(data.theme) ? data.theme : DEFAULT_THEME,
  };
}

export function firstName(fullName: string): string {
  const name = fullName.trim().split(/\s+/)[0];
  return name || fullName;
}

export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return '';
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function roleLabel(role: AccountRole): string {
  return ROLE_LABEL[role];
}

const ADMIN_ROLES: readonly AccountRole[] = ['admin', 'superadmin'];

export function hasAnyRole(role: AccountRole | null | undefined, allowed: readonly AccountRole[]): boolean {
  return role != null && allowed.includes(role);
}

export function isAdminRole(role: AccountRole | null | undefined): boolean {
  return hasAnyRole(role, ADMIN_ROLES);
}
