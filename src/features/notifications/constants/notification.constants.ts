import { darkColors } from '@/constants/colors';

/** Category accent colors (aligned to brand palette tokens). */
export const NOTIFICATION_CATEGORY_ACCENT: Record<string, string> = {
  MESSAGES: darkColors.primary.light,
  OUTPASS: darkColors.status.warning,
  SPORTS: darkColors.primary.lavender,
  PROJECTS: darkColors.primary.lavender,
  MARKETPLACE: darkColors.status.success,
  CONNECT: darkColors.primary.lavender,
  DEFAULT: darkColors.primary.accent,
};
