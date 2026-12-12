export interface LoginCredentials {
  email: string;
  password: string;
  rememberMe: boolean;
}

export { AccountRole, AuthFormStep } from './enum/auth.enums';

import type { AccountRole } from './enum/auth.enums';

export interface UserSession {
  id: string;
  email: string;
  fullName: string;
  role: AccountRole;
  token: string;
  tenantId: string;
  campusName: string;
  hostelite: boolean;
  changePasswordRequired: boolean;
  theme?: 'light' | 'dark' | 'system';
  lastLoginAt?: number;
  lastActiveAt?: number;
}

export interface AuthState {
  user: UserSession | null;
  isLoading: boolean;
  error: string | null;
}

export interface LoginApiData {
  id: string;
  email: string;
  fullName: string;
  role: string;
  token: string;
  tenantId: string;
  campusName: string;
  hostelite?: boolean;
  changePasswordRequired?: boolean;
  theme?: string;
}
