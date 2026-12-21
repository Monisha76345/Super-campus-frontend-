import { Ionicons } from '@expo/vector-icons';
import { Image, type ImageSource } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { openService } from '@/lib/navigation/app-navigation';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ShortcutService = Parameters<typeof openService>[1];

type Shortcut = {
  service: ShortcutService;
  title: string;
  subtitle: string;
  image: ImageSource;
  backgroundColor: string;
  borderColor: string;
  subtitleColor: string;
  badgeStyle?: boolean;
};

const SHORTCUT_IMAGES = {
  food: require('../../../../assets/images/shortcuts/food.png'),
  marketplace: require('../../../../assets/images/shortcuts/marketplace.png'),
  sports: require('../../../../assets/images/shortcuts/sports.png'),
  outpass: require('../../../../assets/images/shortcuts/outpass.png'),
  projects: require('../../../../assets/images/shortcuts/projects.png'),
} as const;

export function QuickActionCategories() {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const router = useRouter();

  const topRow: Shortcut[] = [
    {
      service: 'food',
      title: 'Food',
      subtitle: 'Coming soon',
      image: SHORTCUT_IMAGES.food,
      backgroundColor: '#2D1B0D',
      borderColor: '#7A4620',
      subtitleColor: '#F6C690',
      badgeStyle: true,
    },
    {
      service: 'marketplace',
      title: 'Marketplace',
      subtitle: 'Buy & sell',
      image: SHORTCUT_IMAGES.marketplace,
      backgroundColor: '#0C312A',
      borderColor: '#1E6B58',
      subtitleColor: '#A7E3D5',
    },
    {
      service: 'sports',
      title: 'Sports',
      subtitle: 'Book. Play.',
      image: SHORTCUT_IMAGES.sports,
      backgroundColor: '#1B1A39',
      borderColor: '#4A438A',
      subtitleColor: '#C8C3F5',
    },
  ];
  const bottomRow: Shortcut[] = [
    {
      service: 'outpass',
      title: 'Outpass',
      subtitle: 'Request leave',
      image: SHORTCUT_IMAGES.outpass,
      backgroundColor: '#142E3F',
      borderColor: '#2B617F',
      subtitleColor: '#A8D8F0',
    },
    {
      service: 'projects',
      title: 'Projects',
      subtitle: 'Find collaborators',
      image: SHORTCUT_IMAGES.projects,
      backgroundColor: '#252847',
      borderColor: '#4B4F8A',
      subtitleColor: '#C5C8F5',
    },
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
            style={({ pressed }) => [
              styles.cardCol,
              { backgroundColor: item.backgroundColor, borderColor: item.borderColor },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.iconSlot}>
              <Image source={item.image} style={styles.iconImage} contentFit="contain" />
            </View>
            <Text style={styles.cardTitle} numberOfLines={1}>
              {item.title}
            </Text>
            {item.badgeStyle ? (
              <View style={styles.comingSoonPill}>
                <Text style={[styles.comingSoonText, { color: item.subtitleColor }]} numberOfLines={1}>
                  {item.subtitle.toUpperCase()}
                </Text>
              </View>
            ) : (
              <Text style={[styles.cardSub, { color: item.subtitleColor }]} numberOfLines={1}>
                {item.subtitle}
              </Text>
            )}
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
            style={({ pressed }) => [
              styles.cardRow,
              { backgroundColor: item.backgroundColor, borderColor: item.borderColor },
              pressed && styles.cardPressed,
            ]}>
            <View style={styles.iconSlotRow}>
              <Image source={item.image} style={styles.iconImageRow} contentFit="contain" />
            </View>
            <View style={styles.cardRowText}>
              <Text style={styles.cardRowTitle}>{item.title}</Text>
              <Text style={[styles.cardRowSub, { color: item.subtitleColor }]} numberOfLines={2}>
                {item.subtitle}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={15} color={item.subtitleColor} />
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
      minHeight: 138,
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      paddingTop: 12,
      paddingBottom: 14,
      paddingHorizontal: 6,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.cardFill,
    },
    iconSlot: {
      width: '100%',
      height: 76,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    iconImage: {
      width: '92%',
      height: 72,
    },
    cardTitle: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: '#FFFFFF',
      textAlign: 'center',
      marginBottom: 3,
    },
    cardSub: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textSecondary,
      textAlign: 'center',
    },
    comingSoonPill: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: 'rgba(180, 95, 25, 0.35)',
      borderWidth: 1,
      borderColor: 'rgba(246, 198, 144, 0.45)',
    },
    comingSoonText: {
      fontFamily: Typography.bold,
      fontSize: 8.5,
      letterSpacing: 0.4,
      textAlign: 'center',
    },
    rowTwo: {
      flexDirection: 'row',
      gap: 10,
    },
    cardRow: {
      flex: 1,
      minHeight: 92,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      borderRadius: HOME_GLASS.tileRadius,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      paddingVertical: 14,
      paddingHorizontal: 10,
      backgroundColor: glass.cardFill,
    },
    iconSlotRow: {
      width: 58,
      height: 58,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    iconImageRow: {
      width: 58,
      height: 58,
    },
    cardRowText: {
      flex: 1,
      minWidth: 0,
    },
    cardRowTitle: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: '#FFFFFF',
      marginBottom: 2,
    },
    cardRowSub: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textSecondary,
    },
    cardPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
