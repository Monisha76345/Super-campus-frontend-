import { z } from 'zod';

import {
  CONNECT_TABS,
  CONNECT_VIEW_MODES,
  CONNECTION_ACTIONS,
  CONNECTION_STATUSES,
  EVENT_STATUSES,
  OPPORTUNITY_TYPES,
} from '@/features/connect/constants/connect.constants';

const optionalText = z
  .string()
  .trim()
  .transform((value) => value || undefined);

export const opportunityTypeSchema = z.enum(OPPORTUNITY_TYPES);
export const connectionActionSchema = z.enum(CONNECTION_ACTIONS);

export const campusEventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  venue: z.string(),
  startsAt: z.string(),
  endsAt: z.string(),
  capacity: z.number().nullable(),
  registeredCount: z.number(),
  bannerKey: z.string().nullable(),
  bannerUrl: z.string().nullish(),
  status: z.enum(EVENT_STATUSES),
  formattedDate: z.string(),
  formattedTime: z.string(),
  createdBy: z.string(),
});

export const clubMemberSchema = z.object({
  userId: z.string(),
  fullName: z.string(),
  clubRole: z.string(),
  department: z.string(),
  batch: z.string().nullish(),
  usn: z.string().nullish(),
  initials: z.string(),
  isLead: z.boolean(),
});

export const clubPostSchema = z.object({
  id: z.string(),
  clubId: z.string(),
  clubName: z.string(),
  title: z.string().optional(),
  content: z.string(),
  imageUrl: z.string().optional(),
  likes: z.number(),
  isLiked: z.boolean().optional(),
  commentsCount: z.number(),
  createdAt: z.string(),
});

export const clubAchievementSchema = z.object({
  id: z.string(),
  clubId: z.string(),
  title: z.string(),
  description: z.string(),
  badgeText: z.string(),
  date: z.string(),
  imageUrl: z.string().optional(),
});

export const campusClubSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  overview: z.string().nullish(),
  memberCount: z.number(),
  bannerKey: z.string().nullable(),
  bannerUrl: z.string().nullish(),
  status: z.string(),
  leadUserId: z.string().nullish(),
  leadName: z.string().nullish(),
  meetingSchedule: z.string().nullish(),
  roomOrVenue: z.string().nullish(),
  contactEmail: z.string().nullish(),
  isJoined: z.boolean().optional(),
  members: z.array(clubMemberSchema).optional(),
  posts: z.array(clubPostSchema).optional(),
  achievements: z.array(clubAchievementSchema).optional(),
});

export const campusOpportunitySchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  type: opportunityTypeSchema,
  location: z.string(),
  stipendOrSalary: z.string().nullable(),
  description: z.string(),
  applyUrl: z.string().nullable(),
  deadline: z.string().nullable(),
  documentUrl: z.string().nullish(),
  documentName: z.string().nullish(),
  skillsAndEligibility: z.string().nullish(),
  createdBy: z.string().optional(),
  creatorName: z.string().nullish(),
  creatorRole: z.string().nullish(),
  creatorPhotoKey: z.string().nullish(),
  creatorEmail: z.string().nullish(),
});

export const connectMemberSchema = z.object({
  userId: z.string(),
  fullName: z.string(),
  role: z.string(),
  batch: z.string().nullable(),
  department: z.string().nullable(),
  initials: z.string(),
  photoKey: z.string().nullable(),
  usn: z.string().nullable(),
  program: z.string().nullish(),
  email: z.string().nullish(),
  handle: z.string().optional(),
  connectionId: z.string().nullish(),
  connectionStatus: z.enum(CONNECTION_STATUSES).optional(),
});

export const incomingConnectionRequestSchema = z.object({
  connectionId: z.string(),
  requesterUserId: z.string(),
  fullName: z.string(),
  role: z.string(),
  department: z.string().nullable(),
  batch: z.string().nullable(),
  program: z.string().nullable(),
  initials: z.string(),
  handle: z.string(),
  photoKey: z.string().nullable(),
  createdAt: z.string(),
});

export const connectionResultSchema = z.object({
  status: z.string(),
  message: z.string(),
});

export const createEventFormSchema = z.object({
  title: z.string().trim().min(1, 'Please enter an event title.'),
  description: z.string().trim().min(1, 'Please enter event description and participation details.'),
  venue: z.string().trim().min(1, 'Please enter the venue.'),
  startsAt: z.string().trim().min(1, 'Please select event start date & time.'),
  endsAt: z.string().trim().min(1, 'Please select event end date & time.'),
  capacity: z
    .string()
    .trim()
    .refine((value) => value === '' || /^\d+$/.test(value), 'Capacity must be a whole number.')
    .transform((value) => (value ? Number(value) : undefined)),
});

export const createOpportunityFormSchema = z.object({
  title: z.string().trim().min(1, 'Please enter position title.'),
  company: z.string().trim().min(1, 'Please enter company or organization name.'),
  type: opportunityTypeSchema,
  description: z.string().trim().min(1, 'Please enter responsibilities and full position details.'),
  location: z.string().trim().min(1, 'Please enter location (e.g. Bangalore, On-site, Remote).'),
  skillsAndEligibility: optionalText,
  stipendOrSalary: optionalText,
  deadline: optionalText,
  documentUrl: z.string().optional(),
  documentName: z.string().optional(),
});

export const createClubFormSchema = z.object({
  name: z.string().trim().min(1, 'Please enter a name for the club.'),
  category: z.string().trim().min(1, 'Please select or enter a club category.'),
  description: z.string().trim().min(1, 'Please enter a short description of the club.'),
  overview: optionalText,
  leadName: optionalText,
  contactEmail: optionalText,
  meetingSchedule: optionalText,
  roomOrVenue: optionalText,
  achievements: z.string(),
});

export const clubPostFormSchema = z.object({
  content: z.string().trim().min(1, 'Please write something to share on the club channel.'),
});

export const clubAchievementFormSchema = z.object({
  title: z.string().trim().min(1, 'Please enter achievement title.'),
});

export const connectRouteParamsSchema = z.object({
  tab: z.enum(CONNECT_TABS).optional().catch(undefined),
  mode: z.enum(CONNECT_VIEW_MODES).optional().catch(undefined),
});
