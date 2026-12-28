import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { HOME_GLASS } from '@/features/home/constants/home-glass.constants';
import { tintTile } from '@/features/home/utils/tint';
import { useThemedStyles } from '@/theme/app-theme';

type AdminActionRowProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
};

export function AdminActionRow({ icon, title, subtitle, color, onPress }: AdminActionRowProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.iconBox, tintTile(color)]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <View style={styles.textWrapper}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {subtitle}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={17} color={color} />
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: HOME_GLASS.tileRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    iconBox: {
      width: 38,
      height: 38,
      borderRadius: HOME_GLASS.iconRadius,
      borderWidth: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    textWrapper: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.textPrimary,
      marginBottom: 2,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: glass.textSecondary,
    },
    pressed: {
      opacity: 0.85,
      transform: [{ scale: 0.98 }],
    },
  });
}
