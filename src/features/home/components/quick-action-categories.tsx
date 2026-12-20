import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { tintTile } from '@/features/home/utils/tint';
import { openService } from '@/lib/navigation/app-navigation';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ShortcutService = Parameters<typeof openService>[1];

type Shortcut = {
  service: ShortcutService;
  title: string;
  subtitle: string;
  icon: ComponentProps<typeof Ionicons>['name'];
  color: string;
};

export function QuickActionCategories() {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const router = useRouter();

  const topRow: Shortcut[] = [
    { service: 'food', title: 'Food', subtitle: 'Coming soon', icon: 'restaurant', color: colors.accent.amber },
    { service: 'marketplace', title: 'Marketplace', subtitle: 'Buy & sell', icon: 'storefront', color: colors.accent.green },
    { service: 'sports', title: 'Sports', subtitle: 'Book. Play.', icon: 'basketball', color: colors.accent.purple },
  ];
  const bottomRow: Shortcut[] = [
    { service: 'outpass', title: 'Outpass', subtitle: 'Request leave', icon: 'briefcase', color: colors.accent.sky },
    { service: 'projects', title: 'Projects', subtitle: 'Find collaborators', icon: 'apps', color: colors.accent.indigo },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleRow}>
        <View style={styles.headingIndicator} />
        <Text style={styles.sectionHeading} accessibilityRole="header">
          Campus shortcuts
        </Text>
      </View>

      <View style={styles.rowThree}>
        {topRow.map((item) => (
          <Pressable
            key={item.service}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            onPress={() => openService(router, item.service)}
            style={({ pressed }) => [styles.cardCol, pressed && styles.cardPressed]}>
            <View style={[styles.iconBox, tintTile(item.color)]}>
              <Ionicons name={item.icon} size={22} color={item.color} />
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>
            <Text style={styles.cardSub} numberOfLines={1}>
              {item.subtitle}
            </Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.rowTwo}>
        {bottomRow.map((item) => (
          <Pressable
            key={item.service}
            accessibilityRole="button"
            accessibilityLabel={item.title}
            onPress={() => openService(router, item.service)}
            style={({ pressed }) => [styles.cardRow, pressed && styles.cardPressed]}>
            <View style={[styles.iconBoxRow, tintTile(item.color)]}>
              <Ionicons name={item.icon} size={20} color={item.color} />
            </View>
            <View style={styles.cardRowText}>
              <Text style={styles.cardRowTitle}>{item.title}</Text>
              <Text style={styles.cardRowSub} numberOfLines={1}>
                {item.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color={colors.campusGlass.textMuted} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    wrapper: {
      marginBottom: 16,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
      gap: 8,
    },
    headingIndicator: {
      width: 4,
      height: 16,
      borderRadius: 2,
      backgroundColor: glass.accent,
    },
    sectionHeading: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    rowThree: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 10,
    },
    cardCol: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      paddingVertical: 16,
      paddingHorizontal: 6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.cardFill,
    },
    iconBox: {
      width: 46,
      height: 46,
      borderRadius: 14,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
    },
    cardTitle: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.textPrimary,
      textAlign: 'center',
      marginBottom: 2,
    },
    cardSub: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textMuted,
      textAlign: 'center',
    },
    rowTwo: {
      flexDirection: 'row',
      gap: 10,
    },
    cardRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      paddingVertical: 12,
      paddingHorizontal: 12,
      backgroundColor: glass.cardFill,
    },
    iconBoxRow: {
      width: 40,
      height: 40,
      borderRadius: HOME_GLASS.iconRadius,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 10,
    },
    cardRowText: {
      flex: 1,
      minWidth: 0,
    },
    cardRowTitle: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.textPrimary,
      marginBottom: 1,
    },
    cardRowSub: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textMuted,
    },
    cardPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
