import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type SubmissionsBannerProps = {
  count?: number;
  onPressView: () => void;
};

export function SubmissionsBanner({ count = 0, onPressView }: SubmissionsBannerProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconTile}>
          <Ionicons name="hourglass-outline" size={16} color={glass.iconTint} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>My submissions</Text>
          <Text style={styles.subtitle}>Posts sent for approval appear here.</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="View submissions"
        onPress={onPressView}
        hitSlop={6}
        style={({ pressed }) => [styles.linkWrapper, pressed && styles.pressed]}>
        <Text style={styles.linkText}>View submissions</Text>
        <Ionicons name="chevron-forward" size={14} color={glass.accent} />
      </Pressable>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      overflow: 'hidden',
      borderRadius: FEED_GLASS.cardRadius,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      padding: 14,
      marginHorizontal: 12,
      marginBottom: 14,
      backgroundColor: glass.cardFill,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    iconTile: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: glass.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 2,
    },
    countBadge: {
      minWidth: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: glass.chipActiveFill,
      borderWidth: 1,
      borderColor: glass.chipActiveBorder,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 8,
    },
    countText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: glass.chipActiveText,
    },
    linkWrapper: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      marginTop: 12,
      marginLeft: 44,
    },
    linkText: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: glass.accent,
    },
    pressed: {
      opacity: 0.6,
    },
  });
}
