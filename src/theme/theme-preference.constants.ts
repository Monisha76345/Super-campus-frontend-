export const AppTheme = {
  Light: 'light',
  Dark: 'dark',
  System: 'system',
} as const;

export type AppTheme = (typeof AppTheme)[keyof typeof AppTheme];

export const DEFAULT_APP_THEME: AppTheme = AppTheme.Dark;

export function isAppTheme(value: unknown): value is AppTheme {
  return value === AppTheme.Light || value === AppTheme.Dark || value === AppTheme.System;
}
