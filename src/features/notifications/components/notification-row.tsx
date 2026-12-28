import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { AppNotificationItem } from '@/features/notifications/types/notification.types';
import {
  categoryAccent,
  categoryIcon,
  formatRelativeTime,
} from '@/features/notifications/utils/notification-routing';
import { useThemedStyles } from '@/theme/app-theme';

const UNREAD_BORDER_ALPHA = '66';
const ICON_BACKGROUND_ALPHA = '22';

type NotificationRowProps = {
  item: AppNotificationItem;
  onPress: (item: AppNotificationItem) => void;
};

export function NotificationRow({ item, onPress }: NotificationRowProps) {
  const styles = useThemedStyles(createStyles);
  const accent = categoryAccent(item.category);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.isRead ? '' : 'Unread. '}${item.title}`}
      onPress={() => onPress(item)}
      style={({ pressed }) => [
        styles.card,
        !item.isRead && { borderColor: accent + UNREAD_BORDER_ALPHA },
        pressed && styles.pressed,
      ]}>
      <View style={styles.row}>
        <View style={[styles.avatar, { backgroundColor: accent + ICON_BACKGROUND_ALPHA }]}>
          <Ionicons name={categoryIcon(item.category)} size={18} color={accent} />
        </View>
        <View style={styles.copy}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead ? <View style={styles.unreadDot} /> : null}
          </View>
          <Text style={styles.detail} numberOfLines={2}>
            {item.body}
          </Text>
          <Text style={styles.meta}>
            {item.category} · {formatRelativeTime(item.createdAt)}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    card: {
      backgroundColor: Colors.background.surface,
      borderRadius: 18,
      borderWidth: 1.2,
      borderColor: Colors.border.card,
      padding: 14,
      marginBottom: 10,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    avatar: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: {
      flex: 1,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      flex: 1,
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.primary,
      marginBottom: 2,
    },
    detail: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginBottom: 2,
    },
    meta: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.primary.lavender,
    },
    unreadDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: Colors.primary.cyan,
      marginLeft: 8,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
