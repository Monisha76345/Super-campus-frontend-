import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useAppTheme } from '@/theme/app-theme';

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
  const { scheme, colors } = useAppTheme();
  const isLight = scheme === 'light';
  const glass = colors.campusGlass;
  const styles = createStyles(colors, isLight);

  return (
    <View style={styles.container}>
      <View style={[styles.titleRow, isLight && styles.titleCardLight]}>
        {isLight ? (
          <>
            <LinearGradient
              colors={['#2E3390', '#3940AB', '#434BC2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.headerGlowOrb} pointerEvents="none" />
          </>
        ) : null}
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
            <Ionicons name="people-outline" size={18} color={isLight ? '#FFFFFF' : glass.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh feed"
            onPress={onRefresh}
            hitSlop={6}
            style={({ pressed }) => [styles.actionCircle, pressed && styles.pressed]}>
            <Ionicons
              name="refresh"
              size={18}
              color={isLight ? '#FFFFFF' : isRefreshing ? glass.accent : glass.textPrimary}
            />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens, isLight: boolean) {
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
    titleCardLight: {
      alignItems: 'center',
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 16,
      overflow: 'hidden',
      shadowColor: '#2E3390',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 5,
    },
    headerGlowOrb: {
      position: 'absolute',
      right: -28,
      top: -36,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    titleColumn: {
      flex: 1,
    },
    feedTitle: {
      fontFamily: Typography.bold,
      fontSize: 30,
      color: isLight ? '#FFFFFF' : glass.textPrimary,
      letterSpacing: -0.4,
    },
    feedSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: isLight ? '#E0E7FF' : glass.textSecondary,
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
      backgroundColor: isLight ? 'rgba(255, 255, 255, 0.16)' : glass.circle,
      borderWidth: 1,
      borderColor: isLight ? 'rgba(255, 255, 255, 0.28)' : glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
