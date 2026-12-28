import { useMemo } from 'react';

import { useAuthSession } from '@/features/auth/session/auth-session-provider';
import { publicEnv } from '@/lib/config/public-env';
import type { SessionAuth } from '@/types/session-auth.types';

/** Credentials for authenticated API calls, or `null` when signed out. */
export function useSessionAuth(): SessionAuth | null {
  const { user } = useAuthSession();
  const token = user?.token;
  const tenantId = user?.tenantId || publicEnv.tenantId;

  return useMemo(() => (token ? { token, tenantId } : null), [token, tenantId]);
}
