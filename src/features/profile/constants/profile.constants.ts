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
