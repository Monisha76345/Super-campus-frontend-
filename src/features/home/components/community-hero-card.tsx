import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type CommunityHeroCardProps = {
  title: string;
  campusName: string;
  category?: string;
  description: string;
  attendeesCount?: number;
};

export function CommunityHeroCard({
  title,
  campusName,
  category = 'CAMPUS SPOTLIGHT',
  description,
  attendeesCount = 142,
}: CommunityHeroCardProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const glass = colors.campusGlass;
  const router = useRouter();

  const attendees = [
    { initials: 'AK', color: colors.accent.indigo },
    { initials: 'RV', color: colors.accent.green },
    { initials: 'SK', color: colors.accent.amber },
  ];

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.badgePill}>
          <View style={styles.livePulseDot} />
          <Text style={styles.badgeText}>{category}</Text>
        </View>
        <Text style={styles.campusTag} numberOfLines={1}>
          {campusName}
        </Text>
      </View>

      <Text style={styles.titleText}>{title}</Text>
      <Text style={styles.descriptionText}>{description}</Text>

      <View style={styles.footerRow}>
        <View style={styles.attendeesCluster}>
          {attendees.map((attendee, index) => (
            <View
              key={attendee.initials}
              style={[
                styles.miniAvatar,
                { backgroundColor: attendee.color, zIndex: attendees.length - index },
                index > 0 && styles.miniAvatarOverlap,
              ]}>
              <Text style={styles.miniAvatarText}>{attendee.initials}</Text>
            </View>
          ))}
          <Text style={styles.attendeesLabel}>+{attendeesCount} active</Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Explore community"
          onPress={() => router.push('/connect')}
          style={({ pressed }) => [styles.exploreBtn, pressed && styles.pressed]}>
          <LinearGradient
            colors={glass.exploreButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <Text style={styles.exploreText}>Explore</Text>
          <Ionicons name="arrow-forward" size={15} color={glass.onButton} />
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      padding: 18,
      borderRadius: HOME_GLASS.cardRadius,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.cardBorder,
      backgroundColor: glass.cardFill,
      marginBottom: 16,
    },
    topRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      marginBottom: 12,
    },
    badgePill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
      borderRadius: HOME_GLASS.pillRadius,
      paddingHorizontal: 10,
      paddingVertical: 4,
    },
    livePulseDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: glass.accent,
    },
    badgeText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: glass.pillText,
      letterSpacing: 0.8,
    },
    campusTag: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textMuted,
      flexShrink: 1,
    },
    titleText: {
      fontFamily: Typography.black,
      fontSize: 19,
      color: glass.textPrimary,
      letterSpacing: -0.3,
      marginBottom: 4,
    },
    descriptionText: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.textSecondary,
      lineHeight: 18,
      marginBottom: 14,
    },
    footerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 12,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: glass.border,
    },
    attendeesCluster: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    miniAvatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 1.5,
      borderColor: glass.avatarBorder,
      justifyContent: 'center',
      alignItems: 'center',
    },
    miniAvatarOverlap: {
      marginLeft: -8,
    },
    miniAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 8,
      color: glass.onButton,
    },
    attendeesLabel: {
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: glass.textSecondary,
      marginLeft: 8,
    },
    exploreBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderRadius: HOME_GLASS.pillRadius,
      paddingHorizontal: 16,
      paddingVertical: 9,
      overflow: 'hidden',
      boxShadow: glass.shadowExploreButton,
    },
    exploreText: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: glass.onButton,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
