import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileIconTile } from '@/features/profile/components/profile-icon-tile';
import type { ProfileIconName } from '@/features/profile/types/profile.types';
import { useThemedStyles } from '@/theme/app-theme';

type ProfileSectionCardProps = {
  title?: string;
  subtitle?: string;
  icon?: ProfileIconName;
  /** Rendered on the right of the title row, e.g. an Add button. */
  action?: ReactNode;
  /** Makes the whole card pressable (Appearance row). */
  onPress?: () => void;
  accessibilityLabel?: string;
  children?: ReactNode;
};

/** Rounded glass card inside the profile sheet, with an optional icon + title head. */
export function ProfileSectionCard({
  title,
  subtitle,
  icon,
  action,
  onPress,
  accessibilityLabel,
  children,
}: ProfileSectionCardProps) {
  const styles = useThemedStyles(createStyles);

  const head = title ? (
    <View style={styles.cardHead}>
      <View style={styles.headRow}>
        {icon ? <ProfileIconTile icon={icon} /> : null}
        <View style={styles.headCopy}>
          <Text style={styles.cardTitle} accessibilityRole="header">
            {title}
          </Text>
          {subtitle ? <Text style={styles.cardSubtitle}>{subtitle}</Text> : null}
        </View>
      </View>
      {action}
    </View>
  ) : null;

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? title}
        onPress={onPress}
        style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        {head}
        {children}
      </Pressable>
    );
  }

  return (
    <View style={styles.card}>
      {head}
      {children}
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    card: {
      backgroundColor: glass.cardFill,
      borderRadius: 20,
      borderWidth: 1.5,
      borderColor: glass.borderCard,
      marginBottom: 12,
      padding: 15,
      overflow: 'hidden',
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    pressed: { opacity: 0.75 },
    cardHead: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
      gap: 10,
    },
    headRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flex: 1,
      minWidth: 0,
    },
    headCopy: {
      flex: 1,
      minWidth: 0,
    },
    cardTitle: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: glass.textPrimary,
      flexShrink: 1,
    },
    cardSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textMuted,
      marginTop: 2,
      lineHeight: 16,
    },
  });
}
