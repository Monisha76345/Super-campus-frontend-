/**
 * App theme public API — import colors, fonts, and hooks from here.
 *
 * @example
 * import { Typography, useAppTheme, useColors, useThemedStyles } from '@/theme';
 */

export {
  AppThemeProvider,
  useAppTheme,
  useColors,
  useThemedStyles,
} from './app-theme';
export {
  BottomTabInset,
  Colors,
  darkColors,
  lightColors,
  MaxContentWidth,
  Spacing,
  Typography,
} from './tokens';
export type { ColorTokens, TypographyToken } from './tokens';
