import { Image } from 'expo-image';
import { useMemo } from 'react';
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { type ColorTokens, withAlpha } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import type { ConnectMember } from '@/features/connect/types/connect.types';
import { titleCaseRole } from '@/features/connect/utils/connect-members';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { useAppTheme } from '@/theme/app-theme';

const SHADOW_COLOR = '#0F172A';
const AVATAR_TRANSITION_MS = 150;

type MemberCardProps = {
  member: ConnectMember;
  onViewProfile: (member: ConnectMember) => void;
  style?: StyleProp<ViewStyle>;
};

export function MemberCard({ member, onViewProfile, style }: MemberCardProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);
  const imageSource = useAuthedImageSource();
  const photoUri = profilePhotoUri(member.photoKey);

  return (
    <View style={[styles.memberCard, style]}>
      <View style={styles.avatarWrap}>
        {photoUri ? (
          <Image
            source={imageSource(photoUri)}
            style={styles.avatarImage}
            contentFit="cover"
            transition={AVATAR_TRANSITION_MS}
          />
        ) : (
          <Text style={styles.avatarInitial}>{member.initials}</Text>
        )}
      </View>

      <Text style={styles.memberName} numberOfLines={1}>
        {member.fullName}
      </Text>
      <Text style={styles.memberRole}>{titleCaseRole(member.role)}</Text>
      {member.batch ? <Text style={styles.memberBatch}>{member.batch}</Text> : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${member.fullName}'s profile`}
        onPress={() => onViewProfile(member)}
        style={({ pressed }) => [styles.viewProfileBtn, pressed && styles.btnPressed]}
      >
        <Text style={styles.viewProfileText}>View profile</Text>
      </Pressable>
    </View>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    memberCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 22,
      padding: 16,
      alignItems: 'center',
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? Colors.border.subtle : '#CBD5E1',
      shadowColor: SHADOW_COLOR,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: isDark ? 0 : 0.08,
      shadowRadius: 10,
      elevation: isDark ? 0 : 3,
    },
    avatarWrap: {
      width: 58,
      height: 58,
      borderRadius: 29,
      backgroundColor: isDark ? withAlpha(Colors.primary.main, 0.22) : Colors.primary.main,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 10,
      overflow: 'hidden',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 29,
    },
    avatarInitial: {
      fontFamily: Typography.bold,
      fontSize: 22,
      color: Colors.text.onBrand,
    },
    memberName: {
      fontFamily: Typography.bold,
      fontSize: 15.5,
      color: Colors.text.primary,
      marginBottom: 2,
      textAlign: 'center',
    },
    memberRole: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      marginBottom: 2,
      textAlign: 'center',
    },
    memberBatch: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: Colors.text.primary,
      marginBottom: 12,
      textAlign: 'center',
    },
    viewProfileBtn: {
      backgroundColor: Colors.primary.main,
      borderRadius: 20,
      paddingHorizontal: 10,
      height: 38,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.2,
      borderColor: withAlpha(Colors.primary.lavender, isDark ? 0.35 : 0.2),
      shadowColor: Colors.primary.main,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: isDark ? 0.35 : 0.16,
      shadowRadius: 6,
      elevation: 3,
    },
    viewProfileText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.text.onBrand,
    },
    btnPressed: {
      opacity: 0.85,
      transform: [{ scale: 0.97 }],
    },
  });
}
