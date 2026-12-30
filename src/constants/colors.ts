/**
 * Supercampus brand palettes.
 * Dark keeps the midnight indigo canvas. Light keeps the same indigo brand on a light surface.
 * Text that sits on an indigo fill uses onBrand, which stays light in both palettes.
 */

/** `LinearGradient` needs at least two stops. */
export type GradientStops = readonly [string, string, ...string[]];

export type ColorTokens = {
  background: {
    canvas: string;
    canvasAlt: string;
    surface: string;
    surfaceGlass: string;
    surfaceHover: string;
    elevated: string;
    input: string;
    pillInactive: string;
    bar: string;
  };
  border: {
    subtle: string;
    card: string;
    glow: string;
    focus: string;
    error: string;
  };
  primary: {
    main: string;
    accent: string;
    light: string;
    cyan: string;
    lavender: string;
    glow: string;
    ambientRing: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
    accent: string;
    inverse: string;
    dim: string;
    onBrand: string;
    onBrandMuted: string;
  };
  status: {
    online: string;
    error: string;
    errorBackground: string;
    success: string;
    warning: string;
  };
  social: {
    apple: string;
    google: string;
  };
  /** Categorical hues for badges, tags and charts. Pair with `withAlpha` for tinted fills. */
  accent: {
    green: string;
    blue: string;
    indigo: string;
    pink: string;
    amber: string;
    sky: string;
    slate: string;
    red: string;
    purple: string;
    orange: string;
  };
  /** Frosted-glass chat surfaces: inbox sheet, conversation, group and contact sheets. */
  chatGlass: {
    gradient: GradientStops;
    canvas: string;
    canvasDeep: string;
    fill: string;
    fillStrong: string;
    fillChip: string;
    fillChipPressed: string;
    badgeFill: string;
    bubbleMine: string;
    border: string;
    borderSoft: string;
    borderHighlight: string;
    rimLow: string;
    rimSide: string;
    borderBlue: string;
    borderBlueSoft: string;
    circle: string;
    pill: string;
    pillBorder: string;
    pillGlow: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textOnPill: string;
    accent: string;
    accentTint: string;
    iconTint: string;
    avatar: string;
    avatarSoft: string;
    avatarStrong: string;
    avatarBright: string;
    avatarGroup: string;
    avatarGroupDeep: string;
    badgeRing: string;
    selectedFill: string;
    selectedRow: string;
    mediaBackdrop: string;
    videoThumb: string;
    danger: string;
    dangerFill: string;
    dangerBorder: string;
    shadow: string;
    /** Animated rim (`MovingGlassBorder`). */
    rimStatic: string;
    rimMask: string;
    sweepFaint: string;
    sweepBright: string;
    sweepCore: string;
  };
  /** Floating capsule bottom tab bar. */
  tabBar: {
    active: string;
    inactive: string;
    activeIconFill: string;
    badgeRing: string;
    ambientGlow: string;
    shadow: string;
    surface: string;
    fillGradient: GradientStops;
    rimGradient: GradientStops;
    topLine: string;
    bottomLineEdge: string;
    bottomLineCore: string;
    underlineEdge: string;
    underlineCore: string;
  };
  /** Frosted-glass Profile screen: hero, glass sheet, section cards and profile dialogs. */
  profileGlass: {
    gradient: GradientStops;
    heroOverlay: GradientStops;
    canvas: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textMeta: string;
    textShadow: string;
    textHint: string;
    textSoftStrong: string;
    textSoft: string;
    textBody: string;
    textCaption: string;
    textDisabled: string;
    textSubtle: string;
    textEmpty: string;
    textOption: string;
    textCounter: string;
    tagText: string;
    placeholder: string;
    iconLight: string;
    iconIdentity: string;
    iconFaint: string;
    iconHandle: string;
    /** Text and icons on `buttonDark` fills. */
    onButtonDark: string;
    onButtonDarkMuted: string;
    fillDeep: string;
    fillDeepSoft: string;
    fillDeepFaint: string;
    fillDeepGhost: string;
    sheetFill: string;
    cardFill: string;
    fillFaint: string;
    fillChip: string;
    tagFill: string;
    buttonDark: string;
    /** Primary CTA fill (Edit profile, Upload). */
    buttonGradient: GradientStops;
    buttonDarkSoft: string;
    buttonOutlineFill: string;
    modalPanel: string;
    modalBackdrop: string;
    avatarFallback: string;
    avatarFallbackMuted: string;
    avatarRingFill: string;
    avatarRingBorder: string;
    borderStrong: string;
    borderAvatarEdit: string;
    borderAvatarMissing: string;
    sheetRim: string;
    borderButton: string;
    border: string;
    borderSheet: string;
    borderControl: string;
    borderCard: string;
    borderSoft: string;
    hairline: string;
    divider: string;
    tintBlueFill: string;
    tintBlueBorder: string;
    tintBlueBorderStrong: string;
    tintBlueIcon: string;
    tintPurpleFill: string;
    tintPurpleBorder: string;
    tintPurpleIcon: string;
    tintDangerFill: string;
    tintDangerIcon: string;
    sectionLabel: string;
    shadowAvatar: string;
    shadowSheet: string;
    shadowModal: string;
  };
  /** `GlassSelectDropdown` trigger and options panel. */
  glassSelect: {
    border: string;
    triggerFill: string;
    triggerPressedFill: string;
    text: string;
    placeholder: string;
    chevron: string;
    backdrop: string;
    panel: string;
    shadow: string;
    optionFill: string;
    optionBorder: string;
    selectedFill: string;
    selectedBorder: string;
    selectedText: string;
    radioBorder: string;
    radioDot: string;
    optionText: string;
    cancelFill: string;
    cancelBorder: string;
    cancelText: string;
  };
  /** Frosted-glass campus screens (Home, Discover feed): gradient canvas, cards, chips and dialogs. */
  campusGlass: {
    gradient: GradientStops;
    canvas: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textBody: string;
    accent: string;
    circle: string;
    border: string;
    borderSoft: string;
    cardFill: string;
    cardBorder: string;
    chipFill: string;
    chipActiveFill: string;
    chipActiveBorder: string;
    chipActiveText: string;
    pillFill: string;
    pillBorder: string;
    pillText: string;
    avatarFill: string;
    avatarBorder: string;
    avatarText: string;
    iconTileFill: string;
    iconTileBorder: string;
    iconTint: string;
    buttonGradient: GradientStops;
    mottoBadgeGradient: GradientStops;
    mottoBadgeBorder: string;
    shadowMottoBadge: string;
    exploreButtonGradient: GradientStops;
    shadowExploreButton: string;
    onButton: string;
    like: string;
    danger: string;
    dangerFill: string;
    mediaPlaceholder: string;
    /** Frosted card material; identical to the Profile glass sheet. */
    surfaceFill: string;
    /** Solid fill for popups that float over content, so text behind never shows through. */
    dialogFill: string;
    surfaceBorder: string;
    surfaceRim: string;
    shadowSurface: string;
    shadowFab: string;
    modalBackdrop: string;
    modalGradient: GradientStops;
    modalBorder: string;
    shadowModal: string;
    inputFill: string;
    disabledFill: string;
    /** Tint laid over hero photos so white text stays readable. */
    heroOverlay: GradientStops;
    onImage: string;
    onImageMuted: string;
    onImageAccent: string;
    /** Full-screen story viewer: always dark so photos and videos read the same in both themes. */
    storyBackdrop: string;
    storyTrack: string;
    storyScrim: GradientStops;
  };
};

/** Profile glass material; Home and Discover read the same values so the screens match exactly. */
const darkGlassMaterial = {
  gradient: ['#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E'],
  sheetFill: 'rgba(15, 23, 42, 0.42)',
  sheetRim: 'rgba(255, 255, 255, 0.28)',
  borderSheet: 'rgba(255, 255, 255, 0.18)',
  shadowSheet: '0px 12px 32px rgba(0, 0, 0, 0.35)',
  cardFill: 'rgba(255, 255, 255, 0.07)',
  borderCard: 'rgba(255, 255, 255, 0.14)',
} as const;

const lightGlassMaterial = {
  gradient: ['#C7D2FE', '#DBEAFE', '#E0E7FF', '#EFF6FF', '#F5F7FF', '#F8FAFC', '#FFFFFF'],
  sheetFill: 'rgba(255, 255, 255, 0.85)',
  sheetRim: 'rgba(255, 255, 255, 0.98)',
  borderSheet: '#CBD5E1',
  shadowSheet: '0px 14px 36px rgba(15, 23, 42, 0.12)',
  cardFill: '#FFFFFF',
  borderCard: '#CBD5E1',
} as const;

export const darkColors: ColorTokens = {
  background: {
    canvas: '#080F1E',
    canvasAlt: '#080F1E',
    surface: '#0F172A',
    surfaceGlass: 'rgba(15, 23, 42, 0.75)',
    surfaceHover: '#1E293B',
    elevated: '#0F172A',
    input: '#111827',
    pillInactive: '#161B2E',
    bar: '#0F172A',
  },
  border: {
    subtle: '#1E293B',
    card: '#1E293B',
    glow: 'rgba(56, 189, 248, 0.35)',
    focus: '#3B82F6',
    error: '#EF4444',
  },
  primary: {
    main: '#2563EB',
    accent: '#38BDF8',
    light: '#60A5FA',
    cyan: '#38BDF8',
    lavender: '#A5B4FC',
    glow: 'rgba(37, 99, 235, 0.35)',
    ambientRing: 'rgba(37, 99, 235, 0.25)',
  },
  text: {
    primary: '#F8FAFC',
    secondary: '#CBD5E1',
    tertiary: '#94A3B8',
    accent: '#38BDF8',
    inverse: '#FFFFFF',
    dim: 'rgba(248, 250, 252, 0.78)',
    onBrand: '#FFFFFF',
    onBrandMuted: '#C7D2FE',
  },
  status: {
    online: '#10B981',
    error: '#EF4444',
    errorBackground: 'rgba(239, 68, 68, 0.12)',
    success: '#10B981',
    warning: '#F59E0B',
  },
  social: {
    apple: '#FFFFFF',
    google: '#EA4335',
  },
  accent: {
    green: '#10B981',
    blue: '#3B82F6',
    indigo: '#818CF8',
    pink: '#F472B6',
    amber: '#FBBF24',
    sky: '#38BDF8',
    slate: '#94A3B8',
    red: '#EF4444',
    purple: '#A855F7',
    orange: '#F97316',
  },
  chatGlass: {
    gradient: ['#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E', '#080F1E'],
    canvas: '#080F1E',
    canvasDeep: '#080F1E',
    fill: 'rgba(8, 15, 35, 0.28)',
    fillStrong: 'rgba(15, 23, 42, 0.42)',
    fillChip: 'rgba(255, 255, 255, 0.08)',
    fillChipPressed: 'rgba(255, 255, 255, 0.14)',
    badgeFill: 'rgba(255, 255, 255, 0.18)',
    bubbleMine: 'rgba(255, 255, 255, 0.1)',
    border: 'rgba(255, 255, 255, 0.22)',
    borderSoft: 'rgba(255, 255, 255, 0.12)',
    borderHighlight: 'rgba(255, 255, 255, 0.35)',
    rimLow: 'rgba(255, 255, 255, 0.14)',
    rimSide: 'rgba(255, 255, 255, 0.1)',
    borderBlue: 'rgba(56, 189, 248, 0.55)',
    borderBlueSoft: 'rgba(96, 165, 250, 0.35)',
    circle: 'rgba(2, 6, 23, 0.45)',
    pill: '#F8FAFC',
    pillBorder: 'rgba(255, 255, 255, 0.6)',
    pillGlow: '#FFFFFF',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.82)',
    textMuted: 'rgba(255, 255, 255, 0.68)',
    textOnPill: '#0F172A',
    accent: '#BAE6FD',
    accentTint: 'rgba(56, 189, 248, 0.12)',
    iconTint: 'rgba(22, 119, 255, 0.12)',
    avatar: 'rgba(0, 71, 171, 0.9)',
    avatarSoft: 'rgba(0, 71, 171, 0.85)',
    avatarStrong: 'rgba(0, 71, 171, 0.95)',
    avatarBright: 'rgba(37, 99, 235, 0.9)',
    avatarGroup: '#123D85',
    avatarGroupDeep: 'rgba(30, 58, 138, 0.95)',
    badgeRing: '#0B1224',
    selectedFill: 'rgba(37, 99, 235, 0.22)',
    selectedRow: '#16223D',
    mediaBackdrop: '#000000',
    videoThumb: '#0284C7',
    danger: '#FCA5A5',
    dangerFill: 'rgba(239, 68, 68, 0.18)',
    dangerBorder: 'rgba(252, 165, 165, 0.35)',
    shadow: '#000000',
    rimStatic: 'rgba(56, 189, 248, 0.4)',
    rimMask: '#050A14',
    sweepFaint: 'rgba(56, 189, 248, 0.2)',
    sweepBright: '#7DD3FC',
    sweepCore: '#2563EB',
  },
  tabBar: {
    active: '#24518A',
    inactive: '#94A3B8',
    activeIconFill: 'rgba(36, 81, 138, 0.22)',
    badgeRing: '#080B11',
    ambientGlow: 'transparent',
    shadow: '#000000',
    surface: '#0B1224',
    fillGradient: ['rgba(15, 23, 42, 0.92)', 'rgba(8, 15, 35, 0.96)', 'rgba(2, 6, 23, 0.98)'],
    rimGradient: ['#1D3553', '#1D3553'],
    topLine: 'transparent',
    bottomLineEdge: 'transparent',
    bottomLineCore: 'transparent',
    underlineEdge: 'rgba(36, 81, 138, 0.65)',
    underlineCore: '#24518A',
  },
  profileGlass: {
    gradient: darkGlassMaterial.gradient,
    heroOverlay: ['rgba(2, 6, 23, 0.1)', 'rgba(10, 26, 58, 0.35)', 'rgba(10, 26, 58, 0)'],
    canvas: '#080F1E',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.82)',
    textMuted: 'rgba(255, 255, 255, 0.68)',
    textMeta: 'rgba(255, 255, 255, 0.76)',
    textShadow: 'rgba(0, 0, 0, 0.55)',
    textHint: 'rgba(241, 245, 249, 0.95)',
    textSoftStrong: 'rgba(226, 232, 240, 0.92)',
    textSoft: 'rgba(226, 232, 240, 0.9)',
    textBody: 'rgba(226, 232, 240, 0.78)',
    textCaption: 'rgba(226, 232, 240, 0.75)',
    textDisabled: 'rgba(226, 232, 240, 0.7)',
    textSubtle: 'rgba(226, 232, 240, 0.65)',
    textEmpty: 'rgba(226, 232, 240, 0.74)',
    textOption: 'rgba(248, 250, 252, 0.9)',
    textCounter: 'rgba(180, 194, 212, 0.92)',
    tagText: '#F8FAFC',
    placeholder: '#94A3B8',
    iconLight: '#E2E8F0',
    iconIdentity: 'rgba(226, 232, 240, 0.8)',
    iconFaint: 'rgba(226, 232, 240, 0.55)',
    iconHandle: 'rgba(255, 255, 255, 0.75)',
    onButtonDark: '#FFFFFF',
    onButtonDarkMuted: '#E2E8F0',
    fillDeep: 'rgba(2, 6, 23, 0.55)',
    fillDeepSoft: 'rgba(2, 6, 23, 0.45)',
    fillDeepFaint: 'rgba(2, 6, 23, 0.35)',
    fillDeepGhost: 'rgba(2, 6, 23, 0.28)',
    sheetFill: darkGlassMaterial.sheetFill,
    cardFill: darkGlassMaterial.cardFill,
    fillFaint: 'rgba(255, 255, 255, 0.06)',
    fillChip: 'rgba(255, 255, 255, 0.08)',
    tagFill: 'rgba(15, 23, 42, 0.72)',
    buttonDark: 'rgba(8, 12, 22, 0.94)',
    buttonGradient: ['rgba(8, 12, 22, 0.94)', 'rgba(8, 12, 22, 0.94)'],
    buttonDarkSoft: 'rgba(30, 41, 59, 0.92)',
    buttonOutlineFill: 'rgba(15, 23, 42, 0.45)',
    modalPanel: 'rgba(15, 23, 42, 0.97)',
    modalBackdrop: 'rgba(2, 6, 23, 0.86)',
    avatarFallback: 'rgba(30, 58, 138, 0.95)',
    avatarFallbackMuted: 'rgba(30, 41, 59, 0.85)',
    avatarRingFill: 'rgba(37, 99, 235, 0.12)',
    avatarRingBorder: 'rgba(147, 197, 253, 0.45)',
    borderStrong: 'rgba(255, 255, 255, 0.9)',
    borderAvatarEdit: 'rgba(255, 255, 255, 0.35)',
    borderAvatarMissing: 'rgba(148, 163, 184, 0.55)',
    sheetRim: darkGlassMaterial.sheetRim,
    borderButton: 'rgba(255, 255, 255, 0.22)',
    border: 'rgba(255, 255, 255, 0.2)',
    borderSheet: darkGlassMaterial.borderSheet,
    borderControl: 'rgba(255, 255, 255, 0.16)',
    borderCard: darkGlassMaterial.borderCard,
    borderSoft: 'rgba(255, 255, 255, 0.12)',
    hairline: 'rgba(255, 255, 255, 0.1)',
    divider: 'rgba(255, 255, 255, 0.08)',
    tintBlueFill: 'rgba(37, 99, 235, 0.22)',
    tintBlueBorder: 'rgba(96, 165, 250, 0.28)',
    tintBlueBorderStrong: 'rgba(96, 165, 250, 0.55)',
    tintBlueIcon: '#93C5FD',
    tintPurpleFill: 'rgba(168, 85, 247, 0.22)',
    tintPurpleBorder: 'rgba(216, 180, 254, 0.28)',
    tintPurpleIcon: '#E9D5FF',
    tintDangerFill: 'rgba(30, 41, 59, 0.48)',
    tintDangerIcon: '#FCA5A5',
    sectionLabel: 'rgba(147, 197, 253, 0.95)',
    shadowAvatar: '0px 8px 22px rgba(0, 0, 0, 0.45)',
    shadowSheet: darkGlassMaterial.shadowSheet,
    shadowModal: '0px 16px 40px rgba(0, 0, 0, 0.55)',
  },
  glassSelect: {
    border: 'rgba(255, 255, 255, 0.22)',
    triggerFill: 'rgba(2, 6, 23, 0.55)',
    triggerPressedFill: 'rgba(15, 23, 42, 0.75)',
    text: '#FFFFFF',
    placeholder: 'rgba(148, 163, 184, 0.9)',
    chevron: 'rgba(226, 232, 240, 0.85)',
    backdrop: 'rgba(2, 6, 23, 0.86)',
    panel: 'rgba(15, 23, 42, 0.98)',
    shadow: '0px 16px 40px rgba(0, 0, 0, 0.55)',
    optionFill: 'rgba(255, 255, 255, 0.06)',
    optionBorder: 'rgba(255, 255, 255, 0.14)',
    selectedFill: 'rgba(22, 119, 255, 0.22)',
    selectedBorder: 'rgba(22, 119, 255, 0.55)',
    selectedText: '#93C5FD',
    radioBorder: 'rgba(226, 232, 240, 0.55)',
    radioDot: '#4C94FF',
    optionText: 'rgba(248, 250, 252, 0.92)',
    cancelFill: 'rgba(8, 12, 22, 0.94)',
    cancelBorder: 'rgba(255, 255, 255, 0.2)',
    cancelText: '#FFFFFF',
  },
  campusGlass: {
    gradient: darkGlassMaterial.gradient,
    canvas: '#080F1E',
    textPrimary: '#FFFFFF',
    textSecondary: 'rgba(255, 255, 255, 0.82)',
    textMuted: 'rgba(255, 255, 255, 0.68)',
    textBody: 'rgba(241, 245, 249, 0.94)',
    accent: '#7DD3FC',
    circle: 'rgba(2, 6, 23, 0.45)',
    border: 'rgba(255, 255, 255, 0.2)',
    borderSoft: 'rgba(255, 255, 255, 0.12)',
    cardFill: darkGlassMaterial.cardFill,
    cardBorder: darkGlassMaterial.borderCard,
    chipFill: 'rgba(255, 255, 255, 0.08)',
    chipActiveFill: 'rgba(56, 189, 248, 0.18)',
    chipActiveBorder: 'rgba(125, 211, 252, 0.6)',
    chipActiveText: '#BAE6FD',
    pillFill: 'rgba(37, 99, 235, 0.22)',
    pillBorder: 'rgba(96, 165, 250, 0.35)',
    pillText: '#BFDBFE',
    avatarFill: 'rgba(0, 71, 171, 0.9)',
    avatarBorder: 'rgba(147, 197, 253, 0.55)',
    avatarText: '#FFFFFF',
    iconTileFill: 'rgba(37, 99, 235, 0.22)',
    iconTileBorder: 'rgba(96, 165, 250, 0.28)',
    iconTint: '#93C5FD',
    buttonGradient: ['#38BDF8', '#2563EB'],
    mottoBadgeGradient: ['#102344', '#18365D'],
    mottoBadgeBorder: '#1D3553',
    shadowMottoBadge: '0px 6px 14px rgba(0, 0, 0, 0.35)',
    exploreButtonGradient: ['#15345E', '#204B80'],
    shadowExploreButton: '0px 4px 10px rgba(0, 0, 0, 0.28)',
    onButton: '#FFFFFF',
    like: '#F472B6',
    danger: '#FCA5A5',
    dangerFill: 'rgba(239, 68, 68, 0.18)',
    mediaPlaceholder: 'rgba(2, 6, 23, 0.55)',
    surfaceFill: darkGlassMaterial.sheetFill,
    dialogFill: '#0F172A',
    surfaceBorder: darkGlassMaterial.borderSheet,
    surfaceRim: darkGlassMaterial.sheetRim,
    shadowSurface: darkGlassMaterial.shadowSheet,
    shadowFab: '0px 8px 20px rgba(37, 99, 235, 0.55)',
    modalBackdrop: 'rgba(2, 6, 23, 0.78)',
    modalGradient: ['#0E2148', '#0A1630', '#070F22'],
    modalBorder: 'rgba(125, 211, 252, 0.28)',
    shadowModal: '0px 20px 48px rgba(0, 0, 0, 0.6)',
    inputFill: 'rgba(2, 6, 23, 0.45)',
    disabledFill: 'rgba(255, 255, 255, 0.08)',
    heroOverlay: ['rgba(14, 165, 233, 0.18)', 'rgba(37, 99, 235, 0.42)', 'rgba(2, 6, 23, 0.8)'],
    onImage: '#FFFFFF',
    onImageMuted: 'rgba(241, 245, 249, 0.9)',
    onImageAccent: '#BAE6FD',
    storyBackdrop: '#000000',
    storyTrack: 'rgba(255, 255, 255, 0.35)',
    storyScrim: ['rgba(0, 0, 0, 0.55)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.6)'],
  },
};

export const lightColors: ColorTokens = {
  background: {
    canvas: '#F4F6FB',
    canvasAlt: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceGlass: 'rgba(255, 255, 255, 0.92)',
    surfaceHover: '#EEF1F8',
    elevated: '#FFFFFF',
    input: '#F3F5FA',
    pillInactive: '#E7EAF3',
    bar: '#FFFFFF',
  },
  border: {
    subtle: 'rgba(15, 23, 42, 0.08)',
    card: 'rgba(15, 23, 42, 0.1)',
    glow: 'rgba(49, 52, 145, 0.28)',
    focus: '#313491',
    error: '#EF4444',
  },
  primary: {
    main: '#313491',
    accent: '#4F46E5',
    light: '#4F46E5',
    cyan: '#4338CA',
    lavender: '#3730A3',
    glow: 'rgba(49, 52, 145, 0.16)',
    ambientRing: 'rgba(49, 52, 145, 0.12)',
  },
  text: {
    primary: '#0F172A',
    secondary: '#334155',
    tertiary: '#475569',
    accent: '#313491',
    inverse: '#FFFFFF',
    dim: 'rgba(15, 23, 42, 0.78)',
    onBrand: '#FFFFFF',
    onBrandMuted: '#E0E7FF',
  },
  status: {
    online: '#059669',
    error: '#DC2626',
    errorBackground: 'rgba(220, 38, 38, 0.1)',
    success: '#059669',
    warning: '#D97706',
  },
  social: {
    apple: '#0F172A',
    google: '#EA4335',
  },
  accent: {
    green: '#059669',
    blue: '#2563EB',
    indigo: '#4F46E5',
    pink: '#DB2777',
    amber: '#D97706',
    sky: '#0284C7',
    slate: '#64748B',
    red: '#DC2626',
    purple: '#9333EA',
    orange: '#EA580C',
  },
  chatGlass: {
    gradient: ['#E0E7FF', '#EEF2FF', '#F6F7FB', '#F6F7FB', '#F6F7FB', '#F6F7FB', '#FFFFFF'],
    canvas: '#F6F7FB',
    canvasDeep: '#F6F7FB',
    fill: '#FFFFFF',
    fillStrong: '#FFFFFF',
    fillChip: '#FFFFFF',
    fillChipPressed: '#EEF2FF',
    badgeFill: '#FEF3C7',
    bubbleMine: '#E0E7FF',
    border: '#CBD5E1',
    borderSoft: '#CBD5E1',
    borderHighlight: '#FFFFFF',
    rimLow: '#CBD5E1',
    rimSide: '#CBD5E1',
    borderBlue: '#4F46E5',
    borderBlueSoft: '#C7D2FE',
    circle: '#FFFFFF',
    pill: '#313491',
    pillBorder: '#313491',
    pillGlow: '#4F46E5',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    textOnPill: '#FFFFFF',
    accent: '#313491',
    accentTint: '#EEF2FF',
    iconTint: '#EEF2FF',
    avatar: '#313491',
    avatarSoft: '#3B3FA8',
    avatarStrong: '#313491',
    avatarBright: '#4F46E5',
    avatarGroup: '#3730A3',
    avatarGroupDeep: '#312E81',
    badgeRing: '#FFFFFF',
    selectedFill: '#EEF2FF',
    selectedRow: '#EEF2FF',
    mediaBackdrop: '#E2E8F0',
    videoThumb: '#0284C7',
    danger: '#DC2626',
    dangerFill: '#FEE2E2',
    dangerBorder: '#FCA5A5',
    shadow: 'rgba(15, 23, 42, 0.12)',
    rimStatic: '#C7D2FE',
    rimMask: '#FFFFFF',
    sweepFaint: 'rgba(79, 70, 229, 0.2)',
    sweepBright: '#818CF8',
    sweepCore: '#313491',
  },
  tabBar: {
    active: '#313491',
    inactive: '#64748B',
    activeIconFill: 'rgba(37, 99, 235, 0.1)',
    badgeRing: '#FFFFFF',
    ambientGlow: 'rgba(37, 99, 235, 0.1)',
    shadow: 'rgba(15, 23, 42, 0.18)',
    surface: '#FFFFFF',
    fillGradient: ['#FFFFFF', '#F8FAFC', '#FFFFFF'],
    rimGradient: [
      'rgba(56, 189, 248, 0.55)',
      'rgba(37, 99, 235, 0.35)',
      'rgba(14, 165, 233, 0.5)',
      'rgba(37, 99, 235, 0.4)',
      'rgba(56, 189, 248, 0.55)',
    ],
    topLine: 'rgba(56, 189, 248, 0.65)',
    bottomLineEdge: 'rgba(37, 99, 235, 0.35)',
    bottomLineCore: 'rgba(56, 189, 248, 0.7)',
    underlineEdge: '#38BDF8',
    underlineCore: '#2563EB',
  },
  profileGlass: {
    gradient: lightGlassMaterial.gradient,
    heroOverlay: ['rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0)', 'rgba(255, 255, 255, 0)'],
    canvas: '#F6F7FB',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#64748B',
    textMeta: '#475569',
    textShadow: 'rgba(255, 255, 255, 0)',
    textHint: '#0F172A',
    textSoftStrong: '#1E293B',
    textSoft: '#1E293B',
    textBody: '#1E293B',
    textCaption: '#475569',
    textDisabled: '#64748B',
    textSubtle: '#475569',
    textEmpty: '#64748B',
    textOption: '#1E293B',
    textCounter: '#475569',
    tagText: '#313491',
    placeholder: '#64748B',
    iconLight: '#313491',
    iconIdentity: '#313491',
    iconFaint: '#64748B',
    iconHandle: '#313491',
    onButtonDark: '#FFFFFF',
    onButtonDarkMuted: 'rgba(255, 255, 255, 0.9)',
    fillDeep: '#FFFFFF',
    fillDeepSoft: '#FFFFFF',
    fillDeepFaint: '#EEF2FF',
    fillDeepGhost: '#F1F5F9',
    sheetFill: '#F6F7FB',
    cardFill: '#FFFFFF',
    fillFaint: '#EEF2FF',
    fillChip: '#EEF2FF',
    tagFill: '#EEF2FF',
    buttonDark: '#313491',
    buttonGradient: ['#313491', '#3E44B8'],
    buttonDarkSoft: 'rgba(49, 52, 145, 0.1)',
    buttonOutlineFill: '#FFFFFF',
    modalPanel: '#FFFFFF',
    modalBackdrop: 'rgba(15, 23, 42, 0.5)',
    avatarFallback: '#313491',
    avatarFallbackMuted: '#E0E7FF',
    avatarRingFill: 'rgba(255, 255, 255, 0.2)',
    avatarRingBorder: 'rgba(255, 255, 255, 0.85)',
    borderStrong: '#FFFFFF',
    borderAvatarEdit: 'rgba(255, 255, 255, 0.45)',
    borderAvatarMissing: 'rgba(49, 52, 145, 0.4)',
    sheetRim: '#FFFFFF',
    borderButton: 'rgba(49, 52, 145, 0.3)',
    border: '#CBD5E1',
    borderSheet: '#CBD5E1',
    borderControl: '#94A3B8',
    borderCard: '#CBD5E1',
    borderSoft: '#CBD5E1',
    hairline: '#CBD5E1',
    divider: '#CBD5E1',
    tintBlueFill: '#EEF2FF',
    tintBlueBorder: '#C7D2FE',
    tintBlueBorderStrong: '#818CF8',
    tintBlueIcon: '#313491',
    tintPurpleFill: '#FEF3C7',
    tintPurpleBorder: '#FDE68A',
    tintPurpleIcon: '#D97706',
    tintDangerFill: '#FEE2E2',
    tintDangerIcon: '#DC2626',
    sectionLabel: '#313491',
    shadowAvatar: '0px 10px 26px rgba(15, 23, 42, 0.28)',
    shadowSheet: '0px 8px 24px rgba(15, 23, 42, 0.06)',
    shadowModal: '0px 16px 40px rgba(15, 23, 42, 0.24)',
  },
  glassSelect: {
    border: '#CBD5E1',
    triggerFill: '#FFFFFF',
    triggerPressedFill: '#EEF1F8',
    text: '#0F172A',
    placeholder: '#475569',
    chevron: '#334155',
    backdrop: 'rgba(15, 23, 42, 0.45)',
    panel: '#FFFFFF',
    shadow: '0px 16px 40px rgba(15, 23, 42, 0.2)',
    optionFill: '#F8FAFC',
    optionBorder: 'rgba(15, 23, 42, 0.08)',
    selectedFill: 'rgba(49, 52, 145, 0.1)',
    selectedBorder: 'rgba(49, 52, 145, 0.45)',
    selectedText: '#313491',
    radioBorder: 'rgba(15, 23, 42, 0.35)',
    radioDot: '#313491',
    optionText: '#0F172A',
    cancelFill: '#313491',
    cancelBorder: 'rgba(49, 52, 145, 0.4)',
    cancelText: '#FFFFFF',
  },
  campusGlass: {
    gradient: lightGlassMaterial.gradient,
    canvas: '#F6F7FB',
    textPrimary: '#0F172A',
    textSecondary: '#334155',
    textMuted: '#475569',
    textBody: '#1E293B',
    accent: '#313491',
    circle: '#FFFFFF',
    border: '#CBD5E1',
    borderSoft: '#CBD5E1',
    cardFill: lightGlassMaterial.cardFill,
    cardBorder: lightGlassMaterial.borderCard,
    chipFill: '#FFFFFF',
    chipActiveFill: '#313491',
    chipActiveBorder: '#313491',
    chipActiveText: '#FFFFFF',
    pillFill: '#EEF2FF',
    pillBorder: '#C7D2FE',
    pillText: '#313491',
    avatarFill: '#313491',
    avatarBorder: '#FFFFFF',
    avatarText: '#FFFFFF',
    iconTileFill: '#EEF2FF',
    iconTileBorder: '#C7D2FE',
    iconTint: '#313491',
    buttonGradient: ['#313491', '#434BC2'],
    mottoBadgeGradient: ['#313491', '#434BC2'],
    mottoBadgeBorder: 'rgba(255, 255, 255, 0.9)',
    shadowMottoBadge: '0px 8px 20px rgba(49, 52, 145, 0.35)',
    exploreButtonGradient: ['#313491', '#434BC2'],
    shadowExploreButton: '0px 8px 20px rgba(49, 52, 145, 0.35)',
    onButton: '#FFFFFF',
    like: '#DB2777',
    danger: '#DC2626',
    dangerFill: 'rgba(220, 38, 38, 0.08)',
    mediaPlaceholder: '#E0ECFF',
    surfaceFill: lightGlassMaterial.sheetFill,
    dialogFill: '#FFFFFF',
    surfaceBorder: lightGlassMaterial.borderSheet,
    surfaceRim: lightGlassMaterial.sheetRim,
    shadowSurface: lightGlassMaterial.shadowSheet,
    shadowFab: '0px 8px 20px rgba(37, 99, 235, 0.4)',
    modalBackdrop: 'rgba(15, 35, 80, 0.45)',
    modalGradient: ['#FFFFFF', '#F3F8FF', '#E8F1FF'],
    modalBorder: 'rgba(37, 99, 235, 0.2)',
    shadowModal: '0px 20px 48px rgba(30, 58, 138, 0.25)',
    inputFill: '#F3F8FF',
    disabledFill: 'rgba(37, 99, 235, 0.08)',
    heroOverlay: ['rgba(56, 189, 248, 0.15)', 'rgba(37, 99, 235, 0.4)', 'rgba(15, 35, 80, 0.75)'],
    onImage: '#FFFFFF',
    onImageMuted: 'rgba(241, 245, 249, 0.92)',
    onImageAccent: '#BAE6FD',
    storyBackdrop: '#000000',
    storyTrack: 'rgba(255, 255, 255, 0.35)',
    storyScrim: ['rgba(0, 0, 0, 0.55)', 'rgba(0, 0, 0, 0)', 'rgba(0, 0, 0, 0.6)'],
  },
};

/** Dark palette. Screens should read colors from `useColors()` so the saved theme can switch them. */
export const Colors = darkColors;

/**
 * Palettes used inside `GlassColorScope`: transparent canvas over the glow gradient and frosted
 * slate surfaces, so token-based screens look like the Profile glass sheet.
 */
export const darkGlassColors: ColorTokens = {
  ...darkColors,
  background: {
    canvas: 'transparent',
    canvasAlt: 'transparent',
    surface: 'rgba(30, 41, 59, 0.78)',
    surfaceGlass: 'rgba(30, 41, 59, 0.7)',
    surfaceHover: 'rgba(51, 65, 85, 0.82)',
    elevated: 'rgba(30, 41, 59, 0.86)',
    input: darkGlassMaterial.sheetFill,
    pillInactive: 'rgba(255, 255, 255, 0.08)',
    bar: 'rgba(15, 23, 42, 0.82)',
  },
  border: {
    ...darkColors.border,
    subtle: darkGlassMaterial.borderCard,
    card: darkGlassMaterial.borderCard,
  },
};

export const lightGlassColors: ColorTokens = {
  ...lightColors,
  background: {
    canvas: 'transparent',
    canvasAlt: 'transparent',
    surface: 'rgba(255, 255, 255, 0.82)',
    surfaceGlass: 'rgba(255, 255, 255, 0.7)',
    surfaceHover: 'rgba(239, 246, 255, 0.92)',
    elevated: 'rgba(255, 255, 255, 0.9)',
    input: 'rgba(255, 255, 255, 0.75)',
    pillInactive: 'rgba(37, 99, 235, 0.1)',
    bar: 'rgba(255, 255, 255, 0.85)',
  },
  border: {
    ...lightColors.border,
    subtle: lightGlassMaterial.borderCard,
    card: lightGlassMaterial.borderCard,
  },
};

const HEX_COLOR = /^#([0-9a-f]{6})$/i;
const CHANNEL_MAX = 255;

/** `#RRGGBB` → `rgba(r, g, b, alpha)`. Non-hex colors are returned unchanged. */
export function withAlpha(color: string, alpha: number): string {
  const match = HEX_COLOR.exec(color);
  if (!match) return color;
  const value = parseInt(match[1], 16);
  const red = (value >> 16) & CHANNEL_MAX;
  const green = (value >> 8) & CHANNEL_MAX;
  const blue = value & CHANNEL_MAX;
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}
