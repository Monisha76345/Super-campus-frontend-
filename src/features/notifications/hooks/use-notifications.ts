import { useCallback } from 'react';

import { useSessionAuth } from '@/features/auth';
import { notificationApi } from '@/features/notifications/api/notification-api';
import {
  NOTIFICATION_FIRST_PAGE,
  NOTIFICATION_PAGE_SIZE,
} from '@/features/notifications/constants/notification.constants';
import type { AppNotificationItem } from '@/features/notifications/types/notification.types';
import { AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useNotifications(): AsyncResource<AppNotificationItem[]> {
  const session = useSessionAuth();

  const load = useCallback(
    () => (session ? notificationApi.list(session, NOTIFICATION_FIRST_PAGE, NOTIFICATION_PAGE_SIZE) : Promise.resolve([])),
    [session],
  );

  return useAsyncResource(session ? load : null, 'Could not load notifications.');
}
