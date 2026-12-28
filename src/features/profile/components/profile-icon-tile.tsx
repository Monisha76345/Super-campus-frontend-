import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import type { ProfileIconName } from '@/features/profile/types/profile.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileIconTileTone = 'blue' | 'purple' | 'danger';
type ProfileIconTileSize = 'section' | 'feature' | 'menu';

type ProfileIconTileProps = {
  icon: ProfileIconName;
  tone?: ProfileIconTileTone;
  size?: ProfileIconTileSize;
};

const ICON_SIZE: Record<ProfileIconTileSize, number> = {
  section: 16,
  feature: 18,
  menu: 20,
};

/** Tinted rounded square that leads every profile card title. */
export function ProfileIconTile({ icon, tone = 'blue', size = 'section' }: ProfileIconTileProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;
  const iconColor: Record<ProfileIconTileTone, string> = {
    blue: glass.tintBlueIcon,
    purple: glass.tintPurpleIcon,
    danger: glass.tintDangerIcon,
  };

  return (
    <View style={[styles.base, styles[size], styles[tone], size === 'menu' && styles.borderless]}>
      <Ionicons name={icon} size={ICON_SIZE[size]} color={iconColor[tone]} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    base: {
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
    },
    section: {
      width: 32,
      height: 32,
      borderRadius: 10,
    },
    feature: {
      width: 40,
      height: 40,
      borderRadius: 12,
    },
    menu: {
      width: 38,
      height: 38,
      borderRadius: 12,
      marginRight: 14,
    },
    blue: {
      backgroundColor: glass.tintBlueFill,
      borderColor: glass.tintBlueBorder,
    },
    purple: {
      backgroundColor: glass.tintPurpleFill,
      borderColor: glass.tintPurpleBorder,
    },
    danger: {
      backgroundColor: glass.tintDangerFill,
      borderColor: glass.tintDangerFill,
    },
    borderless: {
      borderWidth: 0,
    },
  });
}
