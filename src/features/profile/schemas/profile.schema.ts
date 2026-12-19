import { z } from 'zod';

import {
  ACCOUNT_DELETION_REASONS,
  ProfileVisibility,
  ResidencyStatus,
} from '@/features/profile/constants/profile.constants';

export const profileVisibilitySchema = z.enum(ProfileVisibility);
export const residencyStatusSchema = z.enum(ResidencyStatus);

export const educationEntrySchema = z.object({
  id: z.string(),
  school: z.string(),
  degree: z.string(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  visibility: profileVisibilitySchema,
});

export const experienceEntrySchema = z.object({
  id: z.string(),
  employer: z.string(),
  title: z.string(),
  startDate: z.string().nullable(),
  endDate: z.string().nullable(),
  current: z.boolean(),
  visibility: profileVisibilitySchema,
});

export const skillEntrySchema = z.object({
  id: z.string(),
  name: z.string(),
});

export const campusProfileSchema = z.object({
  id: z.string(),
  usn: z.string(),
  collegeEmail: z.string(),
  role: z.string(),
  department: z.string().nullable(),
  batch: z.string().nullable(),
  firstName: z.string().nullable(),
  lastName: z.string().nullable(),
  handle: z.string().nullable(),
  graduationYear: z.number().nullable(),
  visibility: profileVisibilitySchema,
  residency: residencyStatusSchema,
  bio: z.string().nullable(),
  photoDocumentId: z.number().nullable(),
  photoKey: z.string().nullable(),
  education: z.array(educationEntrySchema),
  experience: z.array(experienceEntrySchema),
  skills: z.array(skillEntrySchema),
});

export const accountDeletionReasonSchema = z.enum(ACCOUNT_DELETION_REASONS);

export const deleteAccountResultSchema = z.object({
  scheduled: z.boolean(),
  hardDeleteAfter: z.string(),
  gracePeriodDays: z.number(),
});

export const accountThemeSchema = z.object({ theme: z.string() });

// ── Forms ──────────────────────────────────────────────────────

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || undefined)
  .optional();

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const optionalIsoDate = (label: string) =>
  optionalText.refine(
    (value) => value === undefined || ISO_DATE_PATTERN.test(value),
    `${label} date must be formatted YYYY-MM-DD. Please pick it using the calendar.`,
  );

export const educationFormSchema = z.object({
  school: z.string().trim().min(1, 'School and degree are required.'),
  degree: z.string().trim().min(1, 'School and degree are required.'),
  startDate: optionalIsoDate('Start'),
  endDate: optionalIsoDate('End'),
  visibility: profileVisibilitySchema.optional(),
});

export const experienceFormSchema = z
  .object({
    employer: z.string().trim().min(1, 'Employer and title are required.'),
    title: z.string().trim().min(1, 'Employer and title are required.'),
    startDate: optionalIsoDate('Start'),
    endDate: optionalText,
    current: z.boolean().optional(),
    visibility: profileVisibilitySchema.optional(),
  })
  .refine((values) => values.current || values.endDate === undefined || ISO_DATE_PATTERN.test(values.endDate), {
    path: ['endDate'],
    message: 'End date must be formatted YYYY-MM-DD. Please pick it using the calendar.',
  })
  .transform((values) => (values.current ? { ...values, endDate: undefined } : values));

export const profileDetailsFormSchema = z.object({
  firstName: z.string().trim().min(1, 'First name and last name are required.'),
  lastName: z.string().trim().min(1, 'First name and last name are required.'),
  usn: z.string().trim().min(1, 'USN / Student ID is required.'),
});

export const skillFormSchema = z.string().trim().min(1, 'Enter a skill');

export const deleteAccountFormSchema = z
  .object({
    reason: accountDeletionReasonSchema,
    reasonDetail: optionalText,
    confirmed: z.literal(true, { error: 'Please confirm that you understand this action.' }),
  })
  .refine((values) => values.reason !== 'others' || Boolean(values.reasonDetail), {
    path: ['reasonDetail'],
    message: 'Tell us a little more about why you are leaving.',
  });
