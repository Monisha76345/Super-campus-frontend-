import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { initials } from '@/features/auth';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type HomeHeaderProps = {
  userName: string;
  onProfilePress?: () => void;
};

export function HomeHeader({
  userName,
  onProfilePress,
}: HomeHeaderProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const glass = colors.campusGlass;
  const { showAlert } = useAppAlert();

  return (
    <View style={styles.headerContainer}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Open profile"
        onPress={onProfilePress || (() => showAlert('Profile', `Logged in as ${userName}`, 'info'))}
        style={({ pressed }) => [styles.profileSection, pressed && styles.pressed]}>
        <View style={styles.avatarRing}>
          <LinearGradient
            colors={glass.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.avatarInner}>
            <Text style={styles.avatarInitials}>{initials(userName)}</Text>
          </LinearGradient>
          <View style={styles.onlineBadge} />
        </View>

        <View style={styles.greetingColumn}>
          <Text style={styles.salutationText}>Welcome back,</Text>
          <Text style={styles.userNameText} numberOfLines={1}>
            {userName}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    headerContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 6,
      marginBottom: 6,
    },
    profileSection: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      flexShrink: 1,
    },
    avatarRing: {
      width: 46,
      height: 46,
      borderRadius: 23,
      padding: 2,
      backgroundColor: glass.pillFill,
      borderWidth: 1.5,
      borderColor: glass.avatarBorder,
      boxShadow: glass.shadowFab,
    },
    avatarInner: {
      flex: 1,
      borderRadius: 20,
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarInitials: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.onButton,
      letterSpacing: 0.5,
    },
    onlineBadge: {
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
    greetingColumn: {
      justifyContent: 'center',
      flexShrink: 1,
    },
    salutationText: {
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: glass.textSecondary,
      letterSpacing: 0.2,
    },
    userNameText: {
      fontFamily: Typography.black,
      fontSize: 17,
      color: glass.textPrimary,
      letterSpacing: -0.3,
    },
    pressed: {
      opacity: 0.75,
      transform: [{ scale: 0.97 }],
    },
  });
}
