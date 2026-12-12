/**
 * Layout spacing and legacy Expo color aliases.
 * Prefer `@/theme` (`useColors`, `Typography`, `Spacing`) in app UI.
 * Brand palettes live in `colors.ts`; fonts in `fonts.ts`.
 */

import '@/global.css';

import { Platform } from 'react-native';

import { darkColors, lightColors } from './colors';
import { Typography } from './fonts';

/** @deprecated Prefer `useColors()` / `darkColors` / `lightColors` from `@/theme`. */
export const Colors = {
  light: {
    text: lightColors.text.primary,
    background: lightColors.background.canvas,
    backgroundElement: lightColors.background.surfaceHover,
    backgroundSelected: lightColors.border.subtle,
    textSecondary: lightColors.text.secondary,
  },
  dark: {
    text: darkColors.text.primary,
    background: darkColors.background.canvas,
    backgroundElement: darkColors.background.surfaceHover,
    backgroundSelected: darkColors.border.subtle,
    textSecondary: darkColors.text.secondary,
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

/** Platform font stacks for web/system fallbacks. App UI uses `Typography` (Outfit). */
export const Fonts = Platform.select({
  ios: {
    sans: Typography.regular,
    serif: 'ui-serif',
    rounded: Typography.regular,
    mono: 'ui-monospace',
  },
  default: {
    sans: Typography.regular,
    serif: 'serif',
    rounded: Typography.regular,
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
