import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { useAuthSession, useSessionAuth } from '@/features/auth';
import { notificationApi } from '@/features/notifications/api/notification-api';
import { UNREAD_COUNT_POLL_MS } from '@/features/notifications/constants/notification.constants';

type UnreadNotificationCount = {
  count: number;
  refresh: () => Promise<void>;
};

export function useUnreadNotificationCount(pollMs = UNREAD_COUNT_POLL_MS): UnreadNotificationCount {
  const { isReady } = useAuthSession();
  const session = useSessionAuth();
  const [count, setCount] = useState(0);

  const refresh = useCallback(async () => {
    if (!session) return;
    // A failed poll keeps the last known count; the next poll retries.
    await notificationApi.unreadCount(session).then(setCount, () => undefined);
  }, [session]);

  useEffect(() => {
    if (!isReady || !session) return;
    void refresh();
    const interval = setInterval(() => void refresh(), pollMs);
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refresh();
    });
    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [isReady, session, refresh, pollMs]);

  return { count: session ? count : 0, refresh };
}
