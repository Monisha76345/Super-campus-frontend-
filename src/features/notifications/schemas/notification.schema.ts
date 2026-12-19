import { z } from 'zod';

export const NOTIFICATION_CATEGORIES = [
  'MESSAGES',
  'PROJECTS',
  'OUTPASS',
  'SPORTS',
  'MARKETPLACE',
  'CONNECT',
  'CAMPUS',
] as const;

export const notificationCategorySchema = z.enum(NOTIFICATION_CATEGORIES).catch('CAMPUS');

export const appNotificationItemSchema = z.object({
  id: z.string(),
  category: notificationCategorySchema,
  type: z.string(),
  title: z.string(),
  body: z.string(),
  data: z.record(z.string(), z.unknown()).nullish(),
  actorId: z.string().nullish(),
  isRead: z.boolean(),
  createdAt: z.string(),
});

export const appNotificationListSchema = z.array(appNotificationItemSchema);

export const appNotificationPageSchema = z.object({
  data: appNotificationListSchema,
  meta: z.object({
    totalItems: z.number(),
    currentPage: z.number(),
    itemsPerPage: z.number(),
  }).passthrough(),
});

export const unreadCountSchema = z.object({ count: z.number() });

export const markAllReadResultSchema = z.object({ updated: z.number() });

export const deviceTokenResultSchema = z.object({ ok: z.boolean() });

export const notificationPreferenceSchema = z.object({
  messagesEnabled: z.boolean(),
  projectsEnabled: z.boolean(),
  outpassEnabled: z.boolean(),
  sportsEnabled: z.boolean(),
  marketplaceEnabled: z.boolean(),
  connectEnabled: z.boolean(),
  campusEnabled: z.boolean(),
});
