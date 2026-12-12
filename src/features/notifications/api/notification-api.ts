import { apiRequest } from '@/lib/api/api-client';
import type { SessionAuth } from '@/lib/api/session-auth';
import type {
  AppNotificationItem,
  NotificationPreference,
} from '../types/notification-types';

function auth(authSession: SessionAuth) {
  return { token: authSession.token, tenantId: authSession.tenantId };
}

export const notificationApi = {
  list(session: SessionAuth, limit = 50, offset = 0): Promise<AppNotificationItem[]> {
    return apiRequest<AppNotificationItem[]>(
      `/notifications?limit=${limit}&offset=${offset}`,
      auth(session),
    );
  },

  unreadCount(session: SessionAuth): Promise<{ count: number }> {
    return apiRequest<{ count: number }>('/notifications/unread-count', auth(session));
  },

  markRead(session: SessionAuth, id: string): Promise<AppNotificationItem> {
    return apiRequest<AppNotificationItem>(`/notifications/${id}/read`, {
      method: 'PATCH',
      ...auth(session),
    });
  },

  markAllRead(session: SessionAuth): Promise<{ updated: number }> {
    return apiRequest<{ updated: number }>('/notifications/read-all', {
      method: 'POST',
      ...auth(session),
    });
  },

  registerDeviceToken(
    session: SessionAuth,
    token: string,
    platform: 'IOS' | 'ANDROID' | 'WEB' | 'UNKNOWN',
  ): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>('/notifications/device-token', {
      method: 'POST',
      ...auth(session),
      body: { token, platform },
    });
  },

  unregisterDeviceToken(session: SessionAuth, token: string): Promise<{ ok: true }> {
    return apiRequest<{ ok: true }>('/notifications/device-token', {
      method: 'DELETE',
      ...auth(session),
      body: { token },
    });
  },

  getPreferences(session: SessionAuth): Promise<NotificationPreference> {
    return apiRequest<NotificationPreference>('/notifications/preferences', auth(session));
  },

  updatePreferences(
    session: SessionAuth,
    body: Partial<NotificationPreference>,
  ): Promise<NotificationPreference> {
    return apiRequest<NotificationPreference>('/notifications/preferences', {
      method: 'PATCH',
      ...auth(session),
      body,
    });
  },
};
