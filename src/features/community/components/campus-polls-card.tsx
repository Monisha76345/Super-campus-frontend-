import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

export function CampusPollsCard() {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  return (
    <View style={styles.card}>
      <View style={styles.iconContainer}>
        <Ionicons name="stats-chart" size={18} color={glass.iconTint} />
      </View>
      <Text style={styles.title}>Campus polls</Text>
      <Text style={styles.subtitle}>Polls and voting are not available yet.</Text>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      overflow: 'hidden',
      borderRadius: FEED_GLASS.cardRadius,
      borderWidth: 1.4,
      borderColor: glass.cardBorder,
      padding: 20,
      marginHorizontal: 12,
      marginBottom: 12,
      alignItems: 'center',
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
      justifyContent: 'center',
      backgroundColor: glass.cardFill,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 12,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: glass.textPrimary,
      marginBottom: 4,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      textAlign: 'center',
    },
  });
}
