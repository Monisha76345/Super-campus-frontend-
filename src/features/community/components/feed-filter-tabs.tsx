import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { FeedFilter } from '@/features/community/types/community.types';
import { useThemedStyles } from '@/theme/app-theme';

export type FeedFilterType = FeedFilter;

type FeedFilterTabsProps = {
  selectedFilter: FeedFilterType;
  onSelectFilter: (filter: FeedFilterType) => void;
};

const TABS: { id: FeedFilterType; label: string }[] = [
  { id: 'campus', label: 'Campus' },
  { id: 'following', label: 'Following' },
  { id: 'clubs', label: 'Clubs' },
];

export function FeedFilterTabs({ selectedFilter, onSelectFilter }: FeedFilterTabsProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isSelected = selectedFilter === tab.id;
        return (
          <Pressable
            key={tab.id}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
            accessibilityLabel={tab.label}
            onPress={() => onSelectFilter(tab.id)}
            style={({ pressed }) => [
              styles.pill,
              isSelected ? styles.activePill : styles.inactivePill,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.label, isSelected ? styles.activeLabel : styles.inactiveLabel]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 12,
      paddingTop: 12,
      paddingBottom: 12,
    },
    pill: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: FEED_GLASS.chipRadius,
      borderWidth: 1,
    },
    activePill: {
      backgroundColor: glass.chipActiveFill,
      borderColor: glass.chipActiveBorder,
    },
    inactivePill: {
      backgroundColor: glass.chipFill,
      borderColor: glass.borderSoft,
    },
    label: {
      fontSize: 12.5,
    },
    activeLabel: {
      fontFamily: Typography.bold,
      color: glass.chipActiveText,
    },
    inactiveLabel: {
      fontFamily: Typography.medium,
      color: glass.textSecondary,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
