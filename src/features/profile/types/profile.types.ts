import type { z } from 'zod';

import type {
  accountDeletionReasonSchema,
  campusProfileSchema,
  deleteAccountResultSchema,
  educationEntrySchema,
  educationFormSchema,
  experienceEntrySchema,
  experienceFormSchema,
  skillEntrySchema,
} from '@/features/profile/schemas/profile.schema';
import type { ProfileVisibility, ResidencyStatus } from '@/features/profile/constants/profile.constants';

export type EducationEntry = z.infer<typeof educationEntrySchema>;
export type ExperienceEntry = z.infer<typeof experienceEntrySchema>;
export type SkillEntry = z.infer<typeof skillEntrySchema>;
export type CampusProfile = z.infer<typeof campusProfileSchema>;
export type AccountDeletionReason = z.infer<typeof accountDeletionReasonSchema>;
export type DeleteAccountResult = z.infer<typeof deleteAccountResultSchema>;
export type EducationInput = z.infer<typeof educationFormSchema>;
export type ExperienceInput = z.infer<typeof experienceFormSchema>;

export type DeleteAccountPayload = {
  reason: AccountDeletionReason;
  reasonDetail?: string;
  confirmed: boolean;
};

export type ProfileUpdate = {
  firstName?: string;
  lastName?: string;
  handle?: string;
  graduationYear?: number;
  visibility?: ProfileVisibility;
  residency?: ResidencyStatus;
  bio?: string;
  department?: string;
  batch?: string;
  usn?: string;
  collegeEmail?: string;
};
