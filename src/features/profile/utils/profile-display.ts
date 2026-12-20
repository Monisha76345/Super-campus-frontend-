import type { UserSession } from '@/features/auth';
import { ADMIN_ROLES, ProfileVisibility } from '@/features/profile/constants/profile.constants';
import type {
  CampusProfile,
  EducationEntry,
  ExperienceEntry,
  ProfileIdentityRow,
} from '@/features/profile/types/profile.types';
import { residencyLabel, visibilityLabel } from '@/features/profile/utils/profile-labels';

const EMPTY_VALUE = '—';

function profileRole(profile: CampusProfile | null, user: UserSession | null): string {
  return (profile?.role || user?.role || '').toUpperCase();
}

/** Drops placeholder dates (`NaN`) that older records were saved with. */
function displayDate(value: string | null): string {
  if (!value || value.includes('NaN')) return '';
  return value;
}

export function isAdminRole(role: string | undefined): boolean {
  const normalized = (role || '').toLowerCase();
  return ADMIN_ROLES.some((adminRole) => adminRole === normalized);
}

/** `STUDENT · ISE (USN: 1NT22IS017)` line under the profile name. */
export function profileHeroMeta(profile: CampusProfile | null, user: UserSession | null): string {
  const roleAndDepartment = [profileRole(profile, user), profile?.department].filter(Boolean).join(' · ');
  const usn = profile?.usn ? `(USN: ${profile.usn})` : '';
  return [roleAndDepartment, usn].filter(Boolean).join(' ');
}

export function profileBatchLabel(profile: CampusProfile | null): string {
  if (profile?.batch) return profile.batch;
  return profile?.graduationYear ? `Class of ${profile.graduationYear}` : EMPTY_VALUE;
}

export function profileIdentityRows(profile: CampusProfile | null, user: UserSession | null): ProfileIdentityRow[] {
  return [
    { icon: 'business-outline', label: 'Campus', value: user?.campusName || EMPTY_VALUE },
    { icon: 'ribbon-outline', label: 'Role', value: profileRole(profile, user) || EMPTY_VALUE },
    { icon: 'id-card-outline', label: 'USN / Student ID', value: profile?.usn || EMPTY_VALUE },
    { icon: 'mail-outline', label: 'College email', value: profile?.collegeEmail || user?.email || EMPTY_VALUE },
    { icon: 'school-outline', label: 'Department', value: profile?.department || EMPTY_VALUE },
    { icon: 'calendar-outline', label: 'Batch', value: profileBatchLabel(profile) },
    { icon: 'home-outline', label: 'Residency', value: profile ? residencyLabel(profile.residency) : EMPTY_VALUE },
    {
      icon: 'eye-outline',
      label: 'Visibility',
      value: visibilityLabel(profile?.visibility ?? ProfileVisibility.Campus),
    },
  ];
}

export function educationSubtitle(item: EducationEntry): string {
  const dates = [displayDate(item.startDate), displayDate(item.endDate)].filter(Boolean).join(' – ');
  return [item.degree, dates].filter(Boolean).join(' · ');
}

export function experienceSubtitle(item: ExperienceEntry): string {
  if (item.current) return 'Current position';
  return [item.startDate, item.endDate].filter(Boolean).join(' - ') || visibilityLabel(item.visibility);
}

export function skillsSubtitle(count: number): string {
  if (!count) return 'Tag the skills you know';
  return `${count} skill${count === 1 ? '' : 's'} on your profile`;
}
