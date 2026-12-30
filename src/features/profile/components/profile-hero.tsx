import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { AuthedImageSource } from '@/features/auth';
import { useAppTheme } from '@/theme/app-theme';

type ProfileHeroProps = {
  topInset: number;
  name: string;
  initial: string;
  /** `STUDENT · ISE (USN: …)` line under the name. */
  meta: string;
  /** Handle (or email fallback) shown in the chip. */
  handleLabel: string;
  photoSource?: AuthedImageSource;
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
  onAppearance,
  onChangePhoto,
  onEditProfile,
}: ProfileHeroProps) {
  const { scheme, colors } = useAppTheme();
  const isLight = scheme === 'light';
  const glass = colors.profileGlass;
  const styles = createStyles(colors, isLight);

  return (
    <View style={styles.container}>
      {isLight ? (
        <LinearGradient
          colors={['#2E3390', '#3940AB', '#434BC2']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
      ) : (
        <LinearGradient colors={glass.heroOverlay} style={StyleSheet.absoluteFill} pointerEvents="none" />
      )}

      <View style={[styles.topBar, { paddingTop: isLight ? 14 : topInset }]}>
        <View style={styles.brandPill}>
          <Ionicons name="sparkles" size={13} color={isLight ? '#FBBF24' : glass.textPrimary} />
          <Text style={styles.brandText} accessibilityRole="header">
            Profile
          </Text>
        </View>
        <View style={styles.topActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Appearance"
            hitSlop={6}
            onPress={onAppearance}
            style={({ pressed }) => [styles.actionButton, pressed && styles.pressed]}>
            <Ionicons name="color-palette-outline" size={19} color={isLight ? '#FFFFFF' : glass.textPrimary} />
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
              <Ionicons name="camera" size={12} color={isLight ? '#2E3390' : glass.onButtonDark} />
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
          <Ionicons name="at" size={12} color={isLight ? '#FDE68A' : glass.iconHandle} />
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
            {!isLight ? (
              <LinearGradient
                colors={glass.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
            ) : null}
            <Ionicons name="create-outline" size={15} color={isLight ? '#2E3390' : glass.onButtonDark} />
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Change photo"
            onPress={onChangePhoto}
            style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
            <Ionicons name="camera-outline" size={15} color={isLight ? '#FFFFFF' : glass.iconLight} />
            <Text style={styles.photoText}>Photo</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens, isLight: boolean) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    container: {
      width: isLight ? undefined : '100%',
      marginHorizontal: isLight ? 12 : 0,
      marginTop: isLight ? 10 : 0,
      marginBottom: isLight ? 12 : 0,
      borderRadius: isLight ? 26 : 0,
      overflow: isLight ? 'hidden' : 'visible',
      position: 'relative',
      paddingBottom: isLight ? 22 : 18,
      ...(isLight
        ? {
            shadowColor: '#2E3390',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: 0.22,
            shadowRadius: 18,
            elevation: 6,
          }
        : {}),
    },
    pressed: { opacity: 0.75 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 18,
      marginBottom: 8,
      zIndex: 2,
    },
    brandPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: isLight ? 'rgba(255, 255, 255, 0.16)' : glass.fillDeep,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: isLight ? 'rgba(255, 255, 255, 0.28)' : glass.border,
    },
    brandText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: isLight ? '#FFFFFF' : glass.textPrimary,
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
      backgroundColor: isLight ? 'rgba(255, 255, 255, 0.16)' : glass.fillDeep,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: isLight ? 'rgba(255, 255, 255, 0.28)' : glass.borderSoft,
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
      backgroundColor: isLight ? '#FBBF24' : glass.buttonDark,
      borderWidth: 2,
      borderColor: glass.borderStrong,
      alignItems: 'center',
      justifyContent: 'center',
    },
    name: {
      fontFamily: Typography.bold,
      fontSize: 26,
      color: isLight ? '#FFFFFF' : glass.textPrimary,
      textAlign: 'center',
      letterSpacing: -0.3,
      textShadowColor: glass.textShadow,
      textShadowOffset: { width: 0, height: 1 },
      textShadowRadius: 4,
    },
    meta: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: isLight ? '#E0E7FF' : glass.textSecondary,
      textAlign: 'center',
      marginTop: 6,
      lineHeight: 18,
      maxWidth: 320,
    },
    handleChip: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: isLight ? 'rgba(255, 255, 255, 0.16)' : glass.tintBlueFill,
      borderRadius: 14,
      paddingHorizontal: 12,
      paddingVertical: 5,
      marginTop: 10,
      borderWidth: 1,
      borderColor: isLight ? 'rgba(255, 255, 255, 0.28)' : glass.tintBlueBorder,
      maxWidth: '92%',
    },
    handleText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: isLight ? '#FFFFFF' : glass.textPrimary,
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
      borderColor: isLight ? '#FFFFFF' : glass.borderButton,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 10,
      backgroundColor: isLight ? '#FFFFFF' : glass.buttonDark,
      overflow: 'hidden',
      boxShadow: glass.shadowAvatar,
    },
    editText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: isLight ? '#2E3390' : glass.onButtonDark,
    },
    photoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      borderWidth: 1,
      borderColor: isLight ? 'rgba(255, 255, 255, 0.35)' : glass.borderButton,
      borderRadius: 22,
      paddingHorizontal: 16,
      paddingVertical: 10,
      backgroundColor: isLight ? 'rgba(255, 255, 255, 0.16)' : glass.buttonOutlineFill,
    },
    photoText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: isLight ? '#FFFFFF' : glass.iconLight,
    },
  });
}
