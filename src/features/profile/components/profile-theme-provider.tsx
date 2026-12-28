import { ReactNode } from 'react';

import { useAuthSession } from '@/features/auth';
import { useSyncAccountTheme } from '@/features/profile/hooks/use-sync-account-theme';
import { AppThemeProvider } from '@/theme/app-theme';

type ProfileThemeProviderProps = {
  children: ReactNode;
};

/** Binds the app theme to the signed-in user's saved preference. Must sit inside `AuthSessionProvider`. */
export function ProfileThemeProvider({ children }: ProfileThemeProviderProps) {
  const { user } = useAuthSession();
  const syncAccountTheme = useSyncAccountTheme();
  const userId = user?.id || user?.email || null;

  return (
    <AppThemeProvider userId={userId} accountTheme={user?.theme} onPreferenceChange={syncAccountTheme}>
      {children}
    </AppThemeProvider>
  );
}
