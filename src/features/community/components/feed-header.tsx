import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type FeedHeaderProps = {
  onRefresh: () => void;
  onConnectPress?: () => void;
  isRefreshing?: boolean;
};

export function FeedHeader({
  onRefresh,
  onConnectPress,
  isRefreshing,
}: FeedHeaderProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  return (
    <View style={styles.container}>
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
      paddingHorizontal: 10,
      paddingTop: 8,
      paddingBottom: 14,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      justifyContent: 'space-between',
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
