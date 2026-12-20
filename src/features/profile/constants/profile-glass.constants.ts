/** Layout settings for the glass Profile screen. Colors live in `colors.profileGlass`; the sheet is `GlassSheet`. */

export const PROFILE_GRADIENT_LOCATIONS = [0, 0.12, 0.32, 0.48, 0.62, 0.82, 1] as const;

export const PROFILE_GLASS_LAYOUT = {
  chipRadius: 16,
} as const;

/** Mirrors the floating capsule in `AppBottomTabs` so the glass sheet ends above it with a gap. */
export const PROFILE_TAB_BAR_CLEARANCE = {
  minBottomInset: 12,
  capsuleOffset: 8,
  capsuleHeight: 64,
  gap: 20,
} as const;

export const PROFILE_HEADER_MIN_TOP_INSET = 16;
export const PROFILE_HEADER_TOP_PADDING = 6;

export const PROFILE_BIO_MAX_LENGTH = 500;
export const PROFILE_GRADUATION_YEAR_DIGITS = 4;
