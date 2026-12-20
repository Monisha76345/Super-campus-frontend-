/**
 * Frosted-glass layout values for the chat screens. Colors live in the `chatGlass` theme tokens.
 * Vertical wash: near-black at top/bottom, cobalt blue mix through the middle (no bloom circle).
 */

export const INBOX_GRADIENT_LOCATIONS = [0, 0.12, 0.32, 0.48, 0.62, 0.82, 1] as const;

export const INBOX_GLASS = {
  blurIntensityIos: 48,
  blurIntensityAndroid: 70,
  /** Nested search field blurs less than the sheet it sits on. */
  searchBlurRatio: 0.55,
  emptyCardBlurRatio: 0.7,
  sheetRadius: 28,
  chipRadius: 18,
  searchRadius: 16,
  circleBtnSize: 44,
  /** Gap between the bottom of the inbox sheet and the floating tab bar. */
  sheetTabBarGap: 20,
} as const;

export const MOVING_GLASS_BORDER = {
  durationMs: 3200,
  borderWidth: 1,
  radius: 24,
  fullTurnDegrees: 360,
  sweepLocations: [0, 0.38, 0.44, 0.49, 0.51, 0.56, 0.62, 1],
} as const;

export const CHAT_COMPOSER = {
  rimWidth: 1.5,
  /** Height assumed for the Android docked composer before its first layout pass. */
  initialDockHeight: 72,
  openKeyboardBottomPadding: 8,
} as const;

/** Approx width of "11:55 pm" at 11px + gap — decides whether the time sits beside or below a message. */
export const MESSAGE_TIME_SLOT_WIDTH = 68;

/** If the window shrank by at least this share of the keyboard height, Android resize already lifted the UI. */
export const KEYBOARD_RESIZE_SHARE = 0.5;

export const GROUP_NAME_MAX_LENGTH = 100;
