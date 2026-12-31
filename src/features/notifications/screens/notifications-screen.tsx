import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Button, Note, SkeletonGate, useAppAlert } from '@/components/ui';
import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { NotificationRow } from '@/features/notifications/components/notification-row';
import { NotificationsSkeleton } from '@/features/notifications/components/notifications-skeleton';
import { useMarkNotificationsRead } from '@/features/notifications/hooks/use-mark-notifications-read';
import { useNotifications } from '@/features/notifications/hooks/use-notifications';
import type { AppNotificationItem } from '@/features/notifications/types/notification.types';
import { routeFromNotificationData } from '@/features/notifications/utils/notification-routing';
import { CampusScreen, useAppHeader } from '@/layouts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

export function NotificationsScreen() {
  const Colors = useColors();
  const styles = useThemedStyles(createStyles);
  const router = useRouter();
  const { showAlert } = useAppAlert();
  const { refreshUnread } = useAppHeader();
  const { data: items = [], isLoading, isRefreshing, error, refetch, setData } = useNotifications();
  const { markRead, markAllRead, isMarkingAll } = useMarkNotificationsRead();

  const unread = items.filter((item) => !item.isRead).length;

  const handleOpen = async (item: AppNotificationItem) => {
    if (!item.isRead && (await markRead(item.id))) {
      setData((prev) => prev?.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
      void refreshUnread();
    }
    routeFromNotificationData(router, item.data);
  };

  const handleMarkAll = async () => {
    if (isMarkingAll) return;
    if (await markAllRead()) {
      setData((prev) => prev?.map((n) => ({ ...n, isRead: true })));
      void refreshUnread();
    } else {
      showAlert('Could not update', 'Notifications were not marked as read. Try again.', 'error');
    }
  };

  return (
    <CampusScreen
      title="Notifications"
      subtitle="Campus alerts across every module."
      activeTab="profile"
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={() => void refetch()} tintColor={Colors.primary.cyan} />
      }>
      <Note>Messages, outpass, sports, projects, marketplace, and connection updates land here.</Note>

      {isLoading ? (
        <SkeletonGate isLoading skeleton={<NotificationsSkeleton />} immediate>
          {null}
        </SkeletonGate>
      ) : error ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>{error}</Text>
          <Button title="Retry" variant="outline" size="sm" onPress={() => void refetch()} />
        </View>
      ) : items.length === 0 ? (
        <View style={styles.emptyCard}>
          <View style={styles.emptyIconBox}>
            <Ionicons name="notifications-outline" size={26} color={Colors.primary.cyan} />
          </View>
          <Text style={styles.emptyTitle}>All caught up!</Text>
          <Text style={styles.emptySubtitle}>
            New campus alerts will show up here as soon as something needs your attention.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.headerRow}>
            <Text style={styles.countBadge}>{unread} unread</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Mark all notifications as read"
              onPress={() => void handleMarkAll()}
              disabled={isMarkingAll || unread === 0}
              hitSlop={8}
              style={({ pressed }) => [
                styles.markAllButton,
                (isMarkingAll || unread === 0) && styles.disabled,
                pressed && styles.pressed,
              ]}>
              {isMarkingAll ? (
                <ActivityIndicator size="small" color={Colors.text.secondary} />
              ) : (
                <Text style={styles.markAllText}>Mark all read</Text>
              )}
            </Pressable>
          </View>
          {items.map((item) => (
            <NotificationRow key={item.id} item={item} onPress={(next) => void handleOpen(next)} />
          ))}
        </>
      )}
    </CampusScreen>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    centered: {
      paddingVertical: 32,
      alignItems: 'center',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 10,
    },
    countBadge: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: Colors.primary.cyan,
      backgroundColor: Colors.primary.glow,
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 10,
      overflow: 'hidden',
    },
    markAllButton: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.background.surfaceHover,
      borderRadius: 18,
      paddingVertical: 9,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    markAllText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
    },
    disabled: {
      opacity: 0.5,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
    emptyCard: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      borderRadius: 20,
      padding: 32,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
      marginTop: 8,
    },
    emptyIconBox: {
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: Colors.primary.glow,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 4,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: Colors.text.primary,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
      lineHeight: 18,
    },
  });
}
