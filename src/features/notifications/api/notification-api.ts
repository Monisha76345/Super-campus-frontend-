import {
  appNotificationItemSchema,
  appNotificationListSchema,
  deviceTokenResultSchema,
  markAllReadResultSchema,
  notificationPreferenceSchema,
  unreadCountSchema,
} from '@/features/notifications/schemas/notification.schema';
import type {
  AppNotificationItem,
  DevicePlatform,
  NotificationPreference,
} from '@/features/notifications/types/notification.types';
import { apiRequest } from '@/lib/api/api-client';
import type { SessionAuth } from '@/types/session-auth.types';

function auth(session: SessionAuth): SessionAuth {
  return { token: session.token, tenantId: session.tenantId };
}

export const notificationApi = {
  async list(session: SessionAuth, limit: number, offset: number): Promise<AppNotificationItem[]> {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    const data = await apiRequest<unknown>(`/notifications?${params.toString()}`, auth(session));
    return appNotificationListSchema.parse(data ?? []);
  },

  async unreadCount(session: SessionAuth): Promise<number> {
    const data = await apiRequest<unknown>('/notifications/unread-count', auth(session));
    return unreadCountSchema.parse(data).count;
  },

  async markRead(session: SessionAuth, id: string): Promise<AppNotificationItem> {
    const data = await apiRequest<unknown>(`/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
      ...auth(session),
    });
    return appNotificationItemSchema.parse(data);
  },

  async markAllRead(session: SessionAuth): Promise<number> {
    const data = await apiRequest<unknown>('/notifications/read-all', { method: 'POST', ...auth(session) });
    return markAllReadResultSchema.parse(data).updated;
  },

  async registerDeviceToken(session: SessionAuth, token: string, platform: DevicePlatform): Promise<void> {
    const data = await apiRequest<unknown>('/notifications/device-token', {
      method: 'POST',
      ...auth(session),
      body: { token, platform },
    });
    deviceTokenResultSchema.parse(data);
  },

  async unregisterDeviceToken(session: SessionAuth, token: string): Promise<void> {
    const data = await apiRequest<unknown>('/notifications/device-token', {
      method: 'DELETE',
      ...auth(session),
      body: { token },
    });
    deviceTokenResultSchema.parse(data);
  },

  async getPreferences(session: SessionAuth): Promise<NotificationPreference> {
    const data = await apiRequest<unknown>('/notifications/preferences', auth(session));
    return notificationPreferenceSchema.parse(data);
  },

  async updatePreferences(
    session: SessionAuth,
    body: Partial<NotificationPreference>,
  ): Promise<NotificationPreference> {
    const data = await apiRequest<unknown>('/notifications/preferences', {
      method: 'PATCH',
      ...auth(session),
      body,
    });
    return notificationPreferenceSchema.parse(data);
  },
};
