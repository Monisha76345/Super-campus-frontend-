import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileSectionCard } from '@/features/profile/components/profile-section-card';
import type { ProfileIdentityRow } from '@/features/profile/types/profile.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileIdentityCardProps = {
  rows: ProfileIdentityRow[];
};

/** "Campus identity" card: read-only directory records, one outlined icon per row. */
export function ProfileIdentityCard({ rows }: ProfileIdentityCardProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  return (
    <ProfileSectionCard icon="shield-checkmark" title="Campus identity" subtitle="Official directory records">
      <View style={styles.list}>
        {rows.map((row, index) => (
          <View key={row.label} style={[styles.row, index > 0 && styles.rowBorder]}>
            <View style={styles.iconWrap}>
              <Ionicons name={row.icon} size={15} color={glass.iconIdentity} />
            </View>
            <View style={styles.copy}>
              <Text style={styles.label}>{row.label}</Text>
              <Text style={styles.value} numberOfLines={2}>
                {row.value}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </ProfileSectionCard>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    list: {
      marginTop: 4,
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: glass.fillDeepGhost,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.hairline,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 12,
      paddingVertical: 11,
    },
    rowBorder: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: glass.divider,
    },
    iconWrap: {
      width: 30,
      height: 30,
      borderRadius: 8,
      backgroundColor: glass.fillFaint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    copy: {
      flex: 1,
      minWidth: 0,
    },
    label: {
      fontSize: 15,
      fontFamily: Typography.bold,
      color: glass.textPrimary,
      marginBottom: 3,
    },
    value: {
      fontSize: 13,
      fontFamily: Typography.regular,
      color: glass.textBody,
      lineHeight: 18,
    },
  });
}
