import { type ColorTokens, withAlpha } from '@/constants/colors';
import type { Project, ProjectStatus, ProjectSupportType } from '@/features/projects/types/project.types';

const BADGE_FILL_ALPHA = 0.16;
const BADGE_BORDER_ALPHA = 0.35;
const ROLE_FILL_ALPHA = 0.15;
const ROLE_BORDER_ALPHA = 0.4;

export type BadgeColors = { label: string; bg: string; border: string; color: string };

const tinted = (label: string, color: string, fillAlpha: number, borderAlpha: number): BadgeColors => ({
  label,
  color,
  bg: withAlpha(color, fillAlpha),
  border: withAlpha(color, borderAlpha),
});

export function projectStatusBadge(status: ProjectStatus, colors: ColorTokens): BadgeColors {
  const { accent } = colors;
  switch (status) {
    case 'OPEN':
      return tinted('Open', accent.green, BADGE_FILL_ALPHA, BADGE_BORDER_ALPHA);
    case 'ACTIVE':
      return tinted('Active', accent.blue, BADGE_FILL_ALPHA, BADGE_BORDER_ALPHA);
    case 'COMPLETED':
      return tinted('Completed', accent.indigo, BADGE_FILL_ALPHA, BADGE_BORDER_ALPHA);
    default:
      return tinted(status, accent.slate, BADGE_FILL_ALPHA, BADGE_BORDER_ALPHA);
  }
}

/** Pill shown next to the project creator's name. `facultyLabel` differs between card and detail. */
export function creatorRoleBadge(role: string | null | undefined, colors: ColorTokens, facultyLabel = 'Faculty'): BadgeColors {
  const { accent } = colors;
  if (role === 'FACULTY') return tinted(facultyLabel, accent.pink, ROLE_FILL_ALPHA, ROLE_BORDER_ALPHA);
  if (role === 'ALUMNI') return tinted('Alumni', accent.amber, ROLE_FILL_ALPHA, ROLE_BORDER_ALPHA);
  return tinted('Student', accent.sky, ROLE_FILL_ALPHA, ROLE_BORDER_ALPHA);
}

export const supportNeed = (project: Project, type: ProjectSupportType) =>
  project.supportNeeds.find((need) => need.serviceType === type);
