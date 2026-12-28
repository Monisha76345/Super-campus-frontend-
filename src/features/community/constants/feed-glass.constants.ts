/** Layout settings for the glass Discover feed. Colors live in `colors.campusGlass`. */

export const FEED_GRADIENT_LOCATIONS = [0, 0.12, 0.32, 0.48, 0.62, 0.82, 1] as const;

export const FEED_GLASS = {
  cardRadius: 20,
  chipRadius: 18,
  circleBtnSize: 38,
  /** FAB sits this far above the top edge of the floating tab bar. */
  fabTabBarGap: 22,
  /** Keeps the last card clear of the floating + button. */
  listFabClearance: 70,
  dialogRadius: 24,
  dialogMaxWidth: 420,
  closeBtnSize: 34,
} as const;
