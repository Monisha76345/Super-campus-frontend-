import type { EducationInput, ExperienceInput } from '@/features/profile/types/profile.types';

export const ProfileVisibility = {
  Private: 'private',
  Campus: 'campus',
  Public: 'public',
} as const;

export type ProfileVisibility = (typeof ProfileVisibility)[keyof typeof ProfileVisibility];

export const ResidencyStatus = {
  NotSet: 'not_set',
  DayScholar: 'day_scholar',
  HostelResident: 'hostel_resident',
} as const;

export type ResidencyStatus = (typeof ResidencyStatus)[keyof typeof ResidencyStatus];

export const ACCOUNT_DELETION_REASONS = ['service_unavailable', 'dont_like_app', 'bad_experience', 'others'] as const;

export const EMPTY_EDUCATION: EducationInput = { school: '', degree: '', visibility: ProfileVisibility.Campus };
export const EMPTY_EXPERIENCE: ExperienceInput = {
  employer: '',
  title: '',
  current: false,
  visibility: ProfileVisibility.Public,
};

export const PHOTO_QUALITY = 0.9;

export const ADMIN_ROLES = ['admin', 'campus_admin', 'superadmin'] as const;
