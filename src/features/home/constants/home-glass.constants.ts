/** Layout settings for the glass Home screen. Colors live in `colors.campusGlass`. */

export const HOME_GRADIENT_LOCATIONS = [0, 0.12, 0.32, 0.48, 0.62, 0.82, 1] as const;

export const HOME_GLASS = {
  cardRadius: 20,
  tileRadius: 18,
  iconRadius: 12,
  pillRadius: 999,
  screenPadding: 16,
  /** Space between the last section and the floating tab bar. */
  tabBarClearance: 24,
} as const;

/** Alpha values for category tiles tinted from a single accent color. */
export const TINT_ALPHA = {
  fill: 0.14,
  border: 0.32,
} as const;
