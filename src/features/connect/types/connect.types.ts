import type { z } from 'zod';

import type { CONNECT_TABS, CONNECT_VIEW_MODES, DIRECTORY_ROLES } from '@/features/connect/constants/connect.constants';
import type {
  campusClubSchema,
  campusEventSchema,
  campusOpportunitySchema,
  clubAchievementSchema,
  clubMemberSchema,
  clubPostSchema,
  connectionActionSchema,
  connectionResultSchema,
  connectMemberSchema,
  createClubFormSchema,
  createEventFormSchema,
  createOpportunityFormSchema,
  incomingConnectionRequestSchema,
  opportunityTypeSchema,
} from '@/features/connect/schemas/connect.schema';

export type ConnectTab = (typeof CONNECT_TABS)[number];
export type ConnectViewMode = (typeof CONNECT_VIEW_MODES)[number];
export type DirectoryRole = (typeof DIRECTORY_ROLES)[number];
export type OpportunityType = z.infer<typeof opportunityTypeSchema>;
export type ConnectionAction = z.infer<typeof connectionActionSchema>;

export type CampusEvent = z.infer<typeof campusEventSchema>;
export type ClubMember = z.infer<typeof clubMemberSchema>;
export type ClubPost = z.infer<typeof clubPostSchema>;
export type ClubAchievement = z.infer<typeof clubAchievementSchema>;
export type CampusClub = z.infer<typeof campusClubSchema>;
export type CampusOpportunity = z.infer<typeof campusOpportunitySchema>;
export type ConnectMember = z.infer<typeof connectMemberSchema>;
export type IncomingConnectionRequest = z.infer<typeof incomingConnectionRequestSchema>;
export type ConnectionResult = z.infer<typeof connectionResultSchema>;

export type CreateEventPayload = z.output<typeof createEventFormSchema> & {
  /** Storage key returned by the media uploader. */
  bannerKey?: string;
};
export type CreateOpportunityPayload = z.output<typeof createOpportunityFormSchema>;

export type CreateClubAchievementPayload = {
  title: string;
  description?: string;
  badgeText?: string;
  date?: string;
};

export type CreateClubPayload = Omit<z.output<typeof createClubFormSchema>, 'achievements'> & {
  achievements?: CreateClubAchievementPayload[];
  bannerKey?: string;
};

export type MemberFilters = { role?: string; batch?: string; query?: string };
