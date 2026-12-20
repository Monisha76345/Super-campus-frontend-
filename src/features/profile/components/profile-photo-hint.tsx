import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfilePhotoHintProps = {
  onPress: () => void;
};

/** Banner shown at the top of the sheet while the profile has no photo. */
export function ProfilePhotoHint({ onPress }: ProfilePhotoHintProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Upload profile photo"
      onPress={onPress}
      style={({ pressed }) => [styles.banner, pressed && styles.pressed]}>
      <View style={styles.iconWrap}>
        <Ionicons name="camera-outline" size={22} color={glass.iconLight} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.title}>Add a profile photo</Text>
        <Text style={styles.subtitle} numberOfLines={3}>
          Complete your campus profile with a clear photo.
        </Text>
      </View>
      <View style={styles.button}>
        <LinearGradient
          colors={glass.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Text style={styles.buttonText}>Upload</Text>
      </View>
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    banner: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.sheetFill,
      borderRadius: 18,
      padding: 14,
      borderWidth: 1,
      borderColor: glass.border,
      marginBottom: 12,
      gap: 10,
      overflow: 'hidden',
    },
    pressed: { opacity: 0.75 },
    iconWrap: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: glass.buttonDarkSoft,
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      borderWidth: 1,
      borderColor: glass.borderButton,
    },
    copy: {
      flex: 1,
      minWidth: 0,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.textHint,
      marginBottom: 2,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      lineHeight: 16,
      color: glass.textSecondary,
    },
    button: {
      backgroundColor: glass.buttonDark,
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
      flexShrink: 0,
      borderWidth: 1,
      borderColor: glass.borderButton,
      overflow: 'hidden',
    },
    buttonText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: glass.onButtonDark,
    },
  });
}
