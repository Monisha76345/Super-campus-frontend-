import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileDialog } from '@/features/profile/components/profile-dialog';
import { ProfileDialogButton } from '@/features/profile/components/profile-dialog-button';
import type { ProfilePhotoSource } from '@/features/profile/types/profile.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfilePhotoModalProps = {
  visible: boolean;
  onClose: () => void;
  onPick: (source: ProfilePhotoSource) => void;
};

/** Gallery / camera chooser for the profile photo. */
export function ProfilePhotoModal({ visible, onClose, onPick }: ProfilePhotoModalProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  return (
    <ProfileDialog visible={visible} onClose={onClose} title="Profile photo">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Choose from gallery"
        onPress={() => onPick('library')}
        style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
        <Ionicons name="images-outline" size={20} color={glass.iconLight} />
        <Text style={styles.choiceText}>Choose from gallery</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Take a photo"
        onPress={() => onPick('camera')}
        style={({ pressed }) => [styles.choice, pressed && styles.pressed]}>
        <Ionicons name="camera-outline" size={20} color={glass.iconLight} />
        <Text style={styles.choiceText}>Take a photo</Text>
      </Pressable>
      <ProfileDialogButton label="Cancel" variant="block" onPress={onClose} />
    </ProfileDialog>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    choice: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: glass.buttonDarkSoft,
      borderRadius: 16,
      borderWidth: 1.5,
      borderColor: glass.borderButton,
      paddingHorizontal: 14,
      paddingVertical: 14,
      marginBottom: 10,
    },
    pressed: { opacity: 0.75 },
    choiceText: {
      fontFamily: Typography.bold,
      color: glass.textPrimary,
      fontSize: 16,
    },
  });
}
