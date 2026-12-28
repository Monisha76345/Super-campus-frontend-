import type { z } from 'zod';

import type {
  applicationFormSchema,
  fundingFormSchema,
  fundingTypeSchema,
  fundProjectResultSchema,
  projectApplicationSchema,
  projectCategorySchema,
  projectContributionSchema,
  projectDocumentSchema,
  projectMediaItemSchema,
  projectSchema,
  projectStageSchema,
  projectStatusSchema,
  projectSupportItemSchema,
  projectSupportTypeSchema,
  projectVisibilitySchema,
} from '@/features/projects/schemas/project.schema';

export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type ProjectCategory = z.infer<typeof projectCategorySchema>;
export type ProjectStage = z.infer<typeof projectStageSchema>;
export type ProjectSupportType = z.infer<typeof projectSupportTypeSchema>;
export type ProjectVisibility = z.infer<typeof projectVisibilitySchema>;
export type FundingType = z.infer<typeof fundingTypeSchema>;
export type ProjectSupportItem = z.infer<typeof projectSupportItemSchema>;
export type ProjectMediaItem = z.infer<typeof projectMediaItemSchema>;
export type ProjectDocument = z.infer<typeof projectDocumentSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectContribution = z.infer<typeof projectContributionSchema>;
export type ProjectApplication = z.infer<typeof projectApplicationSchema>;
export type FundProjectResult = z.infer<typeof fundProjectResultSchema>;
export type FundProjectPayload = z.output<typeof fundingFormSchema> & {
  paymentMethod?: string;
  orderId?: string;
};
export type ApplyToProjectPayload = z.output<typeof applicationFormSchema>;

export type CreateProjectPayload = {
  title: string;
  shortDescription: string;
  moreDetails?: string;
  category: ProjectCategory;
  stage: ProjectStage;
  duration?: string;
  location?: string;
  visibility?: ProjectVisibility;
  fundingTarget?: number;
  skills?: string[];
  supportNeeds?: ProjectSupportItem[];
  bannerUrl?: string;
  pdfDocument?: ProjectDocument | null;
};

/** Omitted fields keep their current value; `pdfDocument: null` removes the attached document. */
export type UpdateProjectPayload = Partial<CreateProjectPayload>;

export type ProjectFilterParams = {
  status?: ProjectStatus;
  category?: ProjectCategory;
  search?: string;
  mine?: boolean;
  domain?: string;
  supportOffered?: string;
  supportRequired?: string;
};
