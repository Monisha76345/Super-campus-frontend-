import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { AppTheme, DEFAULT_APP_THEME, isAppTheme } from '@/theme/theme-preference.constants';

const BASE_THEME_KEY = 'supercampus.theme';

export function getUserThemeKey(userId?: string | null): string {
  if (!userId) return BASE_THEME_KEY;
  const safeId = userId.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${BASE_THEME_KEY}.${safeId}`;
}

export const themePreference = {
  async read(userId?: string | null): Promise<AppTheme> {
    const key = getUserThemeKey(userId);
    let raw: string | null = null;
    try {
      raw =
        Platform.OS === 'web'
          ? globalThis.localStorage?.getItem(key) ?? null
          : await SecureStore.getItemAsync(key);
    } catch {
      raw = null;
    }

    return isAppTheme(raw) ? raw : DEFAULT_APP_THEME;
  },

  async write(theme: AppTheme, userId?: string | null): Promise<void> {
    const key = getUserThemeKey(userId);
    try {
      if (Platform.OS === 'web') {
        globalThis.localStorage?.setItem(key, theme);
        return;
      }
      await SecureStore.setItemAsync(key, theme);
    } catch {
      // Storage failures only lose the cached preference; the in-memory theme still applies.
    }
  },
};
