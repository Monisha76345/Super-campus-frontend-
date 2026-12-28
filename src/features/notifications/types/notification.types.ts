import type { z } from 'zod';

import type {
  appNotificationItemSchema,
  notificationCategorySchema,
  notificationPreferenceSchema,
} from '@/features/notifications/schemas/notification.schema';

export type NotificationCategory = z.infer<typeof notificationCategorySchema>;
export type AppNotificationItem = z.infer<typeof appNotificationItemSchema>;
export type NotificationPreference = z.infer<typeof notificationPreferenceSchema>;

export type DevicePlatform = 'IOS' | 'ANDROID' | 'WEB' | 'UNKNOWN';
