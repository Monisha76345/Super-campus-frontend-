/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#000000',
    background: '#ffffff',
    backgroundElement: '#F0F0F3',
    backgroundSelected: '#E0E1E6',
    textSecondary: '#60646C',
  },
  dark: {
    text: '#ffffff',
    background: '#000000',
    backgroundElement: '#212225',
    backgroundSelected: '#2E3135',
    textSecondary: '#B0B4BA',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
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

/** Floating capsule tab bar (`AppBottomTabs`); screens use it to keep content clear of the bar. */
export const FloatingTabBar = {
  height: 64,
  minBottomInset: 12,
  bottomGap: 8,
} as const;

/** Blur strength of frosted glass surfaces (Profile, Home and Discover sheets). */
export const GlassBlur = {
  intensityIos: 48,
  intensityAndroid: 70,
} as const;

/** Color stop positions for the full-screen glass gradient (`GlowBackground`). */
export const GlowGradientLocations = [0, 0.12, 0.32, 0.48, 0.62, 0.82, 1] as const;

/** Centered modal panels: gap to the screen edge and tallest allowed height. */
export const CenteredDialog = {
  screenInset: 20,
  maxHeight: '86%',
} as const;

/** The large frosted sheet that holds a screen's cards (`GlassSheet`). */
export const GlassSheetLayout = {
  radius: 26,
  /** Gap between the sheet and the screen edge. */
  screenInset: 10,
  paddingTop: 14,
  paddingHorizontal: 12,
  paddingBottom: 18,
} as const;
export const MaxContentWidth = 800;
