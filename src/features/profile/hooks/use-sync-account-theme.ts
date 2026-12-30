import { useCallback } from 'react';

import { useAuthSession, useSessionAuth } from '@/features/auth';
import { profileApi } from '@/features/profile/api/profile-api';
import type { AppTheme } from '@/theme/theme-preference.constants';

/** Returns a fire-and-forget callback that saves the chosen theme on the user's account and cached session. */
export function useSyncAccountTheme(): (theme: AppTheme) => void {
  const session = useSessionAuth();
  const { updateTheme } = useAuthSession();

  return useCallback(
    (theme: AppTheme) => {
      void updateTheme(theme);
      if (!session) return;
      profileApi.updateTheme(theme).catch((err: unknown) => {
        console.warn('Could not sync theme to account:', err);
      });
    },
    [session, updateTheme],
  );
}
