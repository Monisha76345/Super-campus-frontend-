import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type FeedHeaderProps = {
  campusName: string;
  onRefresh: () => void;
  onProfilePress?: () => void;
  onNotificationPress?: () => void;
  onConnectPress?: () => void;
  isRefreshing?: boolean;
};

export function FeedHeader({
  campusName,
  onRefresh,
  onProfilePress,
  onNotificationPress,
  onConnectPress,
  isRefreshing,
}: FeedHeaderProps) {
  const insets = useSafeAreaInsets();
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  return (
    <View style={[styles.container, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.topRow}>
        <View style={styles.brandContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="school" size={16} color={glass.iconTint} />
          </View>
          <Text style={styles.brandTitle}>SuperCampus</Text>
        </View>

        <View style={styles.campusPill}>
          <Ionicons name="location-sharp" size={12} color={glass.pillText} />
          <Text style={styles.campusPillText} numberOfLines={1}>
            {campusName.replace(/\s*campus\s*/i, '').trim()} campus
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Notifications"
          onPress={onNotificationPress}
          hitSlop={8}
          style={({ pressed }) => [styles.actionCircle, pressed && styles.pressed]}>
          <Ionicons name="notifications-outline" size={19} color={glass.textPrimary} />
          <View style={styles.notifDot} />
        </Pressable>
      </View>

      <View style={styles.titleRow}>
        <View style={styles.titleColumn}>
          <Text style={styles.feedTitle} accessibilityRole="header">
            Feed
          </Text>
          <Text style={styles.feedSubtitle}>What’s happening around you</Text>
        </View>

        <View style={styles.actionsGroup}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Connect"
            onPress={onConnectPress}
            hitSlop={6}
            style={({ pressed }) => [styles.actionCircle, pressed && styles.pressed]}>
            <Ionicons name="people-outline" size={18} color={glass.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Profile"
            onPress={onProfilePress}
            hitSlop={6}
            style={({ pressed }) => [styles.actionCircle, pressed && styles.pressed]}>
            <Ionicons name="person-circle-outline" size={20} color={glass.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh feed"
            onPress={onRefresh}
            hitSlop={6}
            style={({ pressed }) => [styles.actionCircle, pressed && styles.pressed]}>
            <Ionicons name="refresh" size={18} color={isRefreshing ? glass.accent : glass.textPrimary} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    container: {
      paddingHorizontal: 18,
      paddingBottom: 14,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      gap: 8,
    },
    brandContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    logoBadge: {
      width: 30,
      height: 30,
      borderRadius: 10,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: glass.textPrimary,
      letterSpacing: -0.3,
    },
    campusPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 14,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
      maxWidth: 160,
      flexShrink: 1,
    },
    campusPillText: {
      fontFamily: Typography.semiBold,
      fontSize: 11.5,
      color: glass.pillText,
      flexShrink: 1,
    },
    notifDot: {
      position: 'absolute',
      top: 8,
      right: 9,
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: glass.accent,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
      paddingTop: 10,
    },
    titleColumn: {
      flex: 1,
    },
    feedTitle: {
      fontFamily: Typography.bold,
      fontSize: 30,
      color: glass.textPrimary,
      letterSpacing: -0.4,
    },
    feedSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      marginTop: 2,
    },
    actionsGroup: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    actionCircle: {
      width: FEED_GLASS.circleBtnSize,
      height: FEED_GLASS.circleBtnSize,
      borderRadius: FEED_GLASS.circleBtnSize / 2,
      backgroundColor: glass.circle,
      borderWidth: 1,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
