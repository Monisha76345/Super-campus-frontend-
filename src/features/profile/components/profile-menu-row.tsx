import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileIconTile } from '@/features/profile/components/profile-icon-tile';
import type { ProfileIconName } from '@/features/profile/types/profile.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileMenuRowProps = {
  icon: ProfileIconName;
  tone?: 'blue' | 'purple' | 'danger';
  /** `feature` = bordered 40pt tile (Appearance); `menu` = flat 38pt tile (Log out, admin). */
  tile?: 'feature' | 'menu';
  title: string;
  subtitle: string;
  /** Omit when the surrounding card is already pressable. */
  onPress?: () => void;
};

/** Icon tile + title/subtitle + chevron, used for Appearance, Log out and admin entries. */
export function ProfileMenuRow({ icon, tone = 'blue', tile = 'menu', title, subtitle, onPress }: ProfileMenuRowProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  const content = (
    <>
      <ProfileIconTile icon={icon} tone={tone} size={tile} />
      <View style={styles.copy}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={glass.textMuted} />
    </>
  );

  const rowStyle = [styles.row, tile === 'feature' && styles.featureRow];

  if (!onPress) {
    return <View style={rowStyle}>{content}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      onPress={onPress}
      style={({ pressed }) => [rowStyle, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    featureRow: {
      gap: 12,
    },
    pressed: { opacity: 0.75 },
    copy: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: glass.textPrimary,
      flexShrink: 1,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textMuted,
      marginTop: 2,
      lineHeight: 16,
    },
  });
}
