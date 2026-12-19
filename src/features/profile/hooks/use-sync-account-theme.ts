import { useCallback } from 'react';

import { useAuthSession } from '@/features/auth';
import { profileApi } from '@/features/profile/api/profile-api';
import type { AppTheme } from '@/theme/theme-preference.constants';

/** Returns a fire-and-forget callback that saves the chosen theme on the user's account. */
export function useSyncAccountTheme(): (theme: AppTheme) => void {
  const { user } = useAuthSession();
  const token = user?.token;
  const tenantId = user?.tenantId;

  return useCallback(
    (theme: AppTheme) => {
      if (!token || !tenantId) {
        return;
      }
      profileApi.updateTheme({ token, tenantId }, theme).catch((err: unknown) => {
        console.warn('Could not sync theme to account:', err);
      });
    },
    [token, tenantId],
  );
}
