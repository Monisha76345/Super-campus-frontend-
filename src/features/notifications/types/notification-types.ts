export { NotificationCategory, NotificationType } from '../enum/notification.enums';

import type { NotificationCategory, NotificationType } from '../enum/notification.enums';

export type AppNotificationItem = {
  id: string;
  category: NotificationCategory;
  type: NotificationType;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  actorId: string | null;
  isRead: boolean;
  createdAt: string;
};

export type NotificationPreference = {
  messagesEnabled: boolean;
  projectsEnabled: boolean;
  outpassEnabled: boolean;
  sportsEnabled: boolean;
  marketplaceEnabled: boolean;
  connectEnabled: boolean;
  campusEnabled: boolean;
};
