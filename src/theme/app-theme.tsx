import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, ColorSchemeName, StyleSheet, type ImageStyle, type TextStyle, type ViewStyle } from 'react-native';

import { ColorTokens, darkColors, darkGlassColors, lightColors, lightGlassColors } from '@/constants/colors';
import { AppTheme, DEFAULT_APP_THEME, isAppTheme } from '@/theme/theme-preference.constants';
import { themePreference } from '@/theme/theme-preference';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

type AppThemeContextValue = {
  preference: AppTheme;
  scheme: 'light' | 'dark';
  colors: ColorTokens;
  setPreference: (theme: AppTheme) => void;
};

type AppThemeProviderProps = {
  children: ReactNode;
  /** Signed-in user id; `null` before login, which forces the dark theme. */
  userId: string | null;
  /** Theme stored on the user's account, if the backend returned one. */
  accountTheme?: string | null;
  /** Called after the user picks a theme so the owner can persist it remotely. */
  onPreferenceChange?: (theme: AppTheme) => void;
};

const AppThemeContext = createContext<AppThemeContextValue | null>(null);

function resolveScheme(preference: AppTheme, system: ColorSchemeName | null): 'light' | 'dark' {
  if (preference === AppTheme.Light) {
    return 'light';
  }
  if (preference === AppTheme.System) {
    return system === 'light' ? 'light' : 'dark';
  }
  return 'dark';
}

type ChosenTheme = { userId: string; theme: AppTheme };

export function AppThemeProvider({ children, userId, accountTheme, onPreferenceChange }: AppThemeProviderProps) {
  // Theme picked by the user or restored from device storage, scoped to the user it belongs to.
  const [chosen, setChosen] = useState<ChosenTheme | null>(null);
  const [systemScheme, setSystemScheme] = useState<ColorSchemeName | null>(Appearance.getColorScheme() ?? 'dark');

  useEffect(() => {
    if (!userId) return;

    let active = true;
    themePreference
      .read(userId)
      .then((saved) => {
        if (!active) return;
        if (saved !== DEFAULT_APP_THEME) {
          setChosen({ userId, theme: saved });
        } else if (isAppTheme(accountTheme)) {
          setChosen({ userId, theme: accountTheme });
          themePreference.write(accountTheme, userId).catch(() => undefined);
        }
      })
      .catch(() => undefined);

    return () => {
      active = false;
    };
  }, [userId, accountTheme]);

  const preference: AppTheme = !userId
    ? DEFAULT_APP_THEME
    : chosen?.userId === userId
      ? chosen.theme
      : isAppTheme(accountTheme)
        ? accountTheme
        : DEFAULT_APP_THEME;

  useEffect(() => {
    const subscription = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme);
    });
    return () => subscription.remove();
  }, []);

  const setPreference = useCallback(
    (theme: AppTheme) => {
      if (!userId) return;
      setChosen({ userId, theme });
      themePreference.write(theme, userId).catch(() => undefined);
      onPreferenceChange?.(theme);
    },
    [userId, onPreferenceChange],
  );

  // Pre-login screens (landing, login, forgot password) are designed for dark mode only.
  const scheme: 'light' | 'dark' = useMemo(() => {
    if (!userId) {
      return 'dark';
    }
    return resolveScheme(preference, systemScheme);
  }, [userId, preference, systemScheme]);

  const colors = scheme === 'light' ? lightColors : darkColors;

  const value = useMemo(
    () => ({ preference, scheme, colors, setPreference }),
    [preference, scheme, colors, setPreference],
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}

export function useAppTheme(): AppThemeContextValue {
  const value = useContext(AppThemeContext);
  if (!value) {
    throw new Error('useAppTheme must be used within AppThemeProvider');
  }
  return value;
}

/** Gives everything inside it the glass palette (transparent canvas, frosted surfaces). */
export function GlassColorScope({ children }: { children: ReactNode }) {
  const parent = useAppTheme();
  const value = useMemo(
    () => ({ ...parent, colors: parent.scheme === 'light' ? lightGlassColors : darkGlassColors }),
    [parent],
  );
  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
}

export function useColors(): ColorTokens {
  return useAppTheme().colors;
}

export function useThemedStyles<T extends NamedStyles<T>>(factory: (colors: ColorTokens) => T): T {
  const colors = useColors();
  return useMemo(() => StyleSheet.create(factory(colors)), [colors, factory]);
}
