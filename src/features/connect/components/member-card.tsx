import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import type { ConnectMember } from '@/features/connect/types/connect.types';
import { titleCaseRole } from '@/features/connect/utils/connect-members';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { useColors, useThemedStyles } from '@/theme/app-theme';

const AVATAR_TRANSITION_MS = 150;

type MemberCardProps = {
  member: ConnectMember;
  onViewProfile: (member: ConnectMember) => void;
  style?: StyleProp<ViewStyle>;
};

export function MemberCard({ member, onViewProfile, style }: MemberCardProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const glass = colors.campusGlass;
  const imageSource = useAuthedImageSource();
  const photoUri = profilePhotoUri(member.photoKey);
  const isConnected = member.connectionStatus === 'ACCEPTED';
  const roleLabel = titleCaseRole(member.role);
  const secondaryMeta = [member.department, member.program, member.handle]
    .filter((value): value is string => Boolean(value && value.trim()))
    .slice(0, 2)
    .join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${member.fullName}'s profile`}
      onPress={() => onViewProfile(member)}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed, style]}>
      <View style={styles.avatarRing}>
        {photoUri ? (
          <Image
            source={imageSource(photoUri)}
            style={styles.avatarImage}
            contentFit="cover"
            transition={AVATAR_TRANSITION_MS}
          />
        ) : (
          <LinearGradient
            colors={glass.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarFallback}>
            <Text style={styles.avatarInitial}>{member.initials}</Text>
          </LinearGradient>
        )}
        {isConnected ? <View style={styles.connectedDot} /> : null}
      </View>

      <View style={styles.infoColumn}>
        <View style={styles.nameRow}>
          <Text style={styles.memberName} numberOfLines={1}>
            {member.fullName}
          </Text>
          {roleLabel ? (
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText} numberOfLines={1}>
                {roleLabel}
              </Text>
            </View>
          ) : null}
        </View>

        {secondaryMeta ? (
          <Text style={styles.secondaryMeta} numberOfLines={1}>
            {secondaryMeta}
          </Text>
        ) : null}

        {member.batch ? (
          <View style={styles.batchRow}>
            <Ionicons name="school-outline" size={12} color={glass.accent} />
            <Text style={styles.memberBatch} numberOfLines={1}>
              {member.batch}
            </Text>
          </View>
        ) : null}
      </View>

      <View style={styles.actionPill}>
        <LinearGradient
          colors={glass.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Text style={styles.actionPillText}>View</Text>
        <Ionicons name="chevron-forward" size={13} color={glass.onButton} />
      </View>
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: glass.cardFill,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      marginBottom: 10,
    },
    cardPressed: {
      opacity: 0.84,
      transform: [{ scale: 0.99 }],
    },
    avatarRing: {
      width: 50,
      height: 50,
      borderRadius: 25,
      padding: 2,
      backgroundColor: glass.pillFill,
      borderWidth: 1.5,
      borderColor: glass.avatarBorder,
      position: 'relative',
      flexShrink: 0,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 23,
    },
    avatarFallback: {
      flex: 1,
      borderRadius: 23,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: glass.onButton,
      letterSpacing: 0.4,
    },
    connectedDot: {
      position: 'absolute',
      bottom: -1,
      right: -1,
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.status.online,
      borderWidth: 2,
      borderColor: glass.canvas,
    },
    infoColumn: {
      flex: 1,
      minWidth: 0,
      gap: 3,
    },
    nameRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    memberName: {
      fontFamily: Typography.bold,
      fontSize: 15.5,
      color: glass.textPrimary,
      letterSpacing: -0.2,
      flexShrink: 1,
    },
    rolePill: {
      paddingHorizontal: 7,
      paddingVertical: 2,
      borderRadius: 999,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
      flexShrink: 0,
    },
    rolePillText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
      color: glass.pillText,
    },
    secondaryMeta: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
    },
    batchRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    memberBatch: {
      fontFamily: Typography.semiBold,
      fontSize: 11.5,
      color: glass.accent,
      flexShrink: 1,
    },
    actionPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 3,
      paddingHorizontal: 11,
      paddingVertical: 7,
      borderRadius: 999,
      overflow: 'hidden',
      flexShrink: 0,
    },
    actionPillText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: glass.onButton,
    },
  });
}
