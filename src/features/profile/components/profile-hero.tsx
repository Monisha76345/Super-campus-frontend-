import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { AuthedImageSource } from '@/features/auth';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileHeroProps = {
  topInset: number;
  name: string;
  initial: string;
  /** `STUDENT · ISE (USN: …)` line under the name. */
  meta: string;
  /** Handle (or email fallback) shown in the chip. */
  handleLabel: string;
  photoSource?: AuthedImageSource;
  onNotifications: () => void;
  onAppearance: () => void;
  onChangePhoto: () => void;
  onEditProfile: () => void;
};

/** Top of the Profile screen: header pill + actions, avatar, name, username chip and CTAs. */
export function ProfileHero({
  topInset,
  name,
  initial,
  meta,
  handleLabel,
  photoSource,
  onNotifications,
  onAppearance,
  onChangePhoto,
  onEditProfile,
}: ProfileHeroProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const glass = colors.profileGlass;

  return (
    <View style={styles.container}>
      <LinearGradient colors={glass.heroOverlay} style={StyleSheet.absoluteFill} pointerEvents="none" />

      <View style={[styles.topBar, { paddingTop: topInset }]}>
        <View style={styles.brandPill}>
          <Ionicons name="sparkles" size={13} color={glass.textPrimary} />
          <Text style={styles.brandText} accessibilityRole="header">
            Profile
          </Text>
        </View>
        <View style={styles.topActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            hitSlop={6}
            onPress={onNotifications}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
            <Ionicons name="notifications-outline" size={19} color={glass.textPrimary} />
            <View style={styles.notificationDot} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Appearance"
            hitSlop={6}
            onPress={onAppearance}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
            <Ionicons name="color-palette-outline" size={19} color={glass.textPrimary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.center}>
        <View style={styles.avatarRing}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change profile photo"
            onPress={onChangePhoto}
            style={styles.avatarWrap}>
            {photoSource ? (
              <Image source={photoSource} style={styles.avatarImage} contentFit="cover" cachePolicy="memory-disk" />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>{initial}</Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Ionicons name="camera" size={12} color={glass.onButtonDark} />
            </View>
          </Pressable>
        </View>

        <Text style={styles.name} accessibilityRole="header">
          {name}
        </Text>
        {meta ? (
          <Text style={styles.meta} numberOfLines={2}>
            {meta}
          </Text>
        ) : null}

        <View style={styles.handleChip}>
          <Ionicons name="at" size={12} color={glass.iconHandle} />
          <Text style={styles.handleText} numberOfLines={1}>
            {handleLabel}
          </Text>
        </View>

        <View style={styles.ctaRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Edit profile"
            onPress={onEditProfile}
            style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
            <LinearGradient
              colors={glass.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <Ionicons name="create-outline" size={15} color={glass.onButtonDark} />
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change photo"
            onPress={onChangePhoto}
            style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
            <Ionicons name="camera-outline" size={15} color={glass.iconLight} />
            <Text style={styles.photoText}>Photo</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    container: {
      minHeight: 300,
      width: '100%',
      position: 'relative',
      justifyContent: 'space-between',
      paddingBottom: 18,
    },
    pressed: { opacity: 0.75 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      zIndex: 2,
    },
    brandPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: glass.fillDeep,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: glass.border,
    },
    brandText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: glass.textPrimary,
      letterSpacing: 0.4,
    },
    topActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    actionButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: glass.fillDeep,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    notificationDot: {
      position: 'absolute',
      top: 8,
      right: 8,
      width: 7,
      height: 7,
      borderRadius: 4,
      backgroundColor: colors.accent.blue,
    },
    center: {
      alignItems: 'center',
      paddingHorizontal: 20,
      zIndex: 2,
    },
    avatarRing: {
      width: 108,
      height: 108,
      borderRadius: 54,
      padding: 3,
      marginBottom: 12,
      borderWidth: 1.5,
      borderColor: glass.avatarRingBorder,
      backgroundColor: glass.avatarRingFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarWrap: {
      width: 96,
      height: 96,
      borderRadius: 48,
      borderWidth: 2.5,
      borderColor: glass.borderStrong,
      position: 'relative',
      overflow: 'visible',
      boxShadow: glass.shadowAvatar,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 48,
    },
    avatarFallback: {
      width: '100%',
      height: '100%',
      borderRadius: 48,
      backgroundColor: glass.avatarFallback,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarInitial: {
      fontFamily: Typography.bold,
      fontSize: 36,
      color: colors.text.onBrand,
    },
    cameraBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: glass.buttonDark,
      borderWidth: 2,
      borderColor: glass.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      fontFamily: Typography.bold,
      fontSize: 26,
      color: glass.textPrimary,
      textAlign: 'center',
      letterSpacing: -0.3,
      textShadowColor: glass.textShadow,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    meta: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      textAlign: 'center',
      marginTop: 8,
      lineHeight: 18,
      maxWidth: 320,
    },
    handleChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: glass.tintBlueFill,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 5,
      marginTop: 10,
      borderWidth: 1,
      borderColor: glass.tintBlueBorder,
      maxWidth: '92%',
    },
    handleText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.textPrimary,
      textAlign: 'center',
      flexShrink: 1,
    },
    ctaRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginTop: 14,
    },
    editButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1.5,
      borderColor: glass.borderButton,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 10,
      backgroundColor: glass.buttonDark,
      overflow: 'hidden',
      boxShadow: glass.shadowAvatar,
    },
    editText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.onButtonDark,
    },
    photoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: glass.borderButton,
      borderRadius: 22,
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: glass.buttonOutlineFill,
    },
    photoText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.iconLight,
    },
  });
}
