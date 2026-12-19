import type { UserSession } from '@/features/auth';
import { ResidencyStatus } from '@/features/profile/constants/profile.constants';
import type { CampusProfile } from '@/features/profile/types/profile.types';

const DEFAULT_DEPARTMENT = 'Computer Science & Engineering';
const DEFAULT_GRADUATION_YEAR = 2025;

/** Fills gaps in a new profile from the signed-in session so the first view is complete. */
export function enrichProfile(profile: CampusProfile, user: UserSession | null): CampusProfile {
  const [first, ...rest] = (user?.fullName || '').trim().split(/\s+/);
  return {
    ...profile,
    firstName: profile.firstName || first || null,
    lastName: profile.lastName || (rest.length ? rest.join(' ') : null),
    collegeEmail: profile.collegeEmail || user?.email || '',
    department: profile.department || DEFAULT_DEPARTMENT,
    batch: profile.batch || (profile.graduationYear ? String(profile.graduationYear) : String(DEFAULT_GRADUATION_YEAR)),
    role: profile.role || user?.role || 'STUDENT',
    residency:
      profile.residency !== ResidencyStatus.NotSet
        ? profile.residency
        : user?.hostelite
          ? ResidencyStatus.HostelResident
          : ResidencyStatus.DayScholar,
    graduationYear: profile.graduationYear || (profile.batch ? Number(profile.batch) : DEFAULT_GRADUATION_YEAR),
    bio:
      profile.bio ||
      `${profile.role || user?.role || 'Student'} at ${user?.campusName || 'Campus'} · ${profile.department || 'Engineering'}`,
  };
}
