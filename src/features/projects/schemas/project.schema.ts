import { z } from 'zod';

import {
  APPLICATION_STATUSES,
  CONTRIBUTION_STATUSES,
  FUNDING_TYPES,
  PROJECT_CATEGORIES,
  PROJECT_STAGES,
  PROJECT_STATUSES,
  PROJECT_SUPPORT_TYPES,
  PROJECT_VISIBILITIES,
} from '@/features/projects/constants/project.constants';

export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export const projectCategorySchema = z.enum(PROJECT_CATEGORIES);
export const projectStageSchema = z.enum(PROJECT_STAGES);
export const projectSupportTypeSchema = z.enum(PROJECT_SUPPORT_TYPES);
export const projectVisibilitySchema = z.enum(PROJECT_VISIBILITIES);
export const fundingTypeSchema = z.enum(FUNDING_TYPES);

export const projectSupportItemSchema = z.object({
  id: z.string().optional(),
  serviceType: projectSupportTypeSchema,
  rolesNeeded: z.string().nullish(),
  numberOfStudents: z.string().nullish(),
  commitment: z.string().nullish(),
  preferredSkills: z.string().nullish(),
  mentorDomain: z.string().nullish(),
  fundingDetails: z.string().nullish(),
});

export const projectMediaItemSchema = z.object({
  id: z.string().optional(),
  mediaType: z.string(),
  fileUrl: z.string(),
  fileName: z.string().nullish(),
});

export const projectDocumentSchema = z.object({
  name: z.string(),
  size: z.number().optional(),
  uri: z.string(),
});

/** Skills arrive as plain names or `{ skillName | name }` records depending on the endpoint. */
const skillListSchema = z
  .array(z.union([z.string(), z.looseObject({ skillName: z.string().optional(), name: z.string().optional() })]))
  .nullish()
  .transform((skills) =>
    (skills ?? [])
      .map((skill) => (typeof skill === 'string' ? skill : skill.skillName || skill.name || ''))
      .filter(Boolean),
  );

export const projectSchema = z.object({
  id: z.string(),
  campusId: z.string(),
  creatorId: z.string(),
  creatorName: z.string().nullish(),
  creatorUsn: z.string().nullish(),
  creatorRole: z.string().nullish(),
  creatorDepartment: z.string().nullish(),
  creatorEmployeeId: z.string().nullish(),
  creatorBatch: z.string().nullish(),
  title: z.string(),
  shortDescription: z.string(),
  moreDetails: z.string().nullish(),
  category: projectCategorySchema.catch('Academic'),
  stage: projectStageSchema.catch('Idea'),
  status: projectStatusSchema,
  duration: z.string().nullish().transform((value) => value ?? ''),
  location: z.string().nullish().transform((value) => value ?? ''),
  visibility: projectVisibilitySchema.catch('CAMPUS_ONLY'),
  bannerUrl: z.string().nullish(),
  fundingTarget: z.coerce.number().optional(),
  fundingRaised: z.coerce.number().optional(),
  backersCount: z.coerce.number().optional(),
  skills: skillListSchema,
  supportNeeds: z.array(projectSupportItemSchema).nullish().transform((value) => value ?? []),
  media: z.array(projectMediaItemSchema).nullish().transform((value) => value ?? []),
  pdfDocument: projectDocumentSchema.nullish(),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const projectContributionSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  contributorName: z.string(),
  contributorRole: z.string().nullish(),
  fundingType: fundingTypeSchema,
  amount: z.coerce.number(),
  paymentMethod: z.string(),
  transactionId: z.string(),
  paymentStatus: z.enum(CONTRIBUTION_STATUSES),
  createdAt: z.string(),
});

export const projectApplicationSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  applicantName: z.string(),
  applicantRole: z.string().nullish(),
  applicantUsn: z.string().nullish(),
  roleApplied: z.string(),
  message: z.string().nullish(),
  status: z.enum(APPLICATION_STATUSES),
  createdAt: z.string(),
});

export const fundProjectResultSchema = z.object({
  contribution: projectContributionSchema,
  project: projectSchema,
});

export const projectBasicsFormSchema = z.object({
  title: z.string().trim().min(1, 'Please enter a project title'),
  shortDescription: z.string().trim().min(1, 'Please provide a short description'),
});

export const fundingFormSchema = z.object({
  amount: z
    .string()
    .trim()
    .transform(Number)
    .pipe(z.number({ error: 'Please enter a valid amount in ₹.' }).positive('Please enter a valid amount in ₹.')),
  fundingType: fundingTypeSchema,
  notes: z
    .string()
    .trim()
    .transform((value) => value || undefined),
});

export const applicationFormSchema = z.object({
  roleApplied: z.string().trim().min(1, 'Please select or specify the role you are applying for.'),
  supportId: z.string().transform((value) => value || undefined),
  message: z
    .string()
    .trim()
    .transform((value) => value || undefined),
});
