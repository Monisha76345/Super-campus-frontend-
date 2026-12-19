import { useCallback, useState } from 'react';

import { useSessionAuth } from '@/features/auth';
import { notificationApi } from '@/features/notifications/api/notification-api';
import { errorMessage } from '@/lib/api/error-message';

type MarkNotificationsRead = {
  markRead: (id: string) => Promise<boolean>;
  markAllRead: () => Promise<boolean>;
  isMarkingAll: boolean;
  error: string | null;
};

export function useMarkNotificationsRead(): MarkNotificationsRead {
  const session = useSessionAuth();
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const markRead = useCallback(
    async (id: string) => {
      if (!session) return false;
      try {
        await notificationApi.markRead(session, id);
        return true;
      } catch (err) {
        setError(errorMessage(err, 'Could not mark notification as read.'));
        return false;
      }
    },
    [session],
  );

  const markAllRead = useCallback(async () => {
    if (!session) return false;
    setIsMarkingAll(true);
    setError(null);
    try {
      await notificationApi.markAllRead(session);
      return true;
    } catch (err) {
      setError(errorMessage(err, 'Could not mark notifications as read.'));
      return false;
    } finally {
      setIsMarkingAll(false);
    }
  }, [session]);

  return { markRead, markAllRead, isMarkingAll, error };
}
