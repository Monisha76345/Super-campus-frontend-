import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { GlassSelectDropdown } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { AuthedImageSource } from '@/features/auth';
import { ProfileDialog } from '@/features/profile/components/profile-dialog';
import { ProfileDialogButton } from '@/features/profile/components/profile-dialog-button';
import { ProfileFormField } from '@/features/profile/components/profile-form-field';
import { ProfileVisibility, ResidencyStatus } from '@/features/profile/constants/profile.constants';
import {
  PROFILE_BIO_MAX_LENGTH,
  PROFILE_GRADUATION_YEAR_DIGITS,
} from '@/features/profile/constants/profile-glass.constants';
import type { CampusProfile, ProfileDetailsField, ProfilePhotoSource } from '@/features/profile/types/profile.types';
import {
  RESIDENCY_OPTIONS,
  VISIBILITY_OPTIONS,
  residencyLabel,
  visibilityLabel,
} from '@/features/profile/utils/profile-labels';
import type { FieldErrors } from '@/lib/validation/field-errors';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileEditModalProps = {
  visible: boolean;
  draft: CampusProfile | null;
  errors: FieldErrors<ProfileDetailsField>;
  photoSource?: AuthedImageSource;
  onChangeDraft: (patch: Partial<CampusProfile>) => void;
  onPickPhoto: (source: ProfilePhotoSource) => void;
  onSave: () => void;
  onClose: () => void;
};

const NON_DIGITS = /\D/g;

function parseGraduationYear(value: string): number | null {
  return Number(value.replace(NON_DIGITS, '').slice(0, PROFILE_GRADUATION_YEAR_DIGITS)) || null;
}

/** "Edit profile" dialog: photo, personal details and campus details. */
export function ProfileEditModal({
  visible,
  draft,
  errors,
  photoSource,
  onChangeDraft,
  onPickPhoto,
  onSave,
  onClose,
}: ProfileEditModalProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;
  const hasPhoto = Boolean(draft?.photoKey);

  return (
    <ProfileDialog
      visible={visible}
      onClose={onClose}
      variant="wide"
      title="Edit profile"
      subtitle="Update your campus details"
      footer={
        <>
          <ProfileDialogButton label="Cancel" variant="footerSecondary" onPress={onClose} />
          <ProfileDialogButton label="Save changes" variant="footerPrimary" onPress={onSave} />
        </>
      }>
      <Text style={styles.sectionLabel}>Photo</Text>
      <View style={styles.photoSection}>
        <View style={styles.photoTopRow}>
          <View style={[styles.avatarWrap, !hasPhoto && styles.avatarWrapMissing]}>
            {photoSource ? (
              <Image source={photoSource} style={styles.avatarImage} contentFit="cover" cachePolicy="memory-disk" />
            ) : (
              <View style={styles.avatarFallback}>
                <Ionicons name="person" size={28} color={glass.textCounter} />
              </View>
            )}
          </View>
          <View style={styles.photoInfo}>
            <Text style={styles.photoTitle}>Profile photo</Text>
            <Text style={styles.photoStatus} numberOfLines={2}>
              {hasPhoto ? 'Photo uploaded' : 'Add a photo from camera or gallery'}
            </Text>
          </View>
        </View>
        <View style={styles.photoButtonsRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Take photo"
            onPress={() => onPickPhoto('camera')}
            style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
            <Ionicons name="camera" size={15} color={glass.onButtonDark} />
            <Text style={styles.photoButtonText} numberOfLines={1}>
              Take Photo
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Choose from gallery"
            onPress={() => onPickPhoto('library')}
            style={({ pressed }) => [styles.photoButton, styles.photoButtonSecondary, pressed && styles.pressed]}>
            <Ionicons name="images-outline" size={15} color={glass.iconLight} />
            <Text style={[styles.photoButtonText, styles.photoButtonTextSecondary]} numberOfLines={1}>
              Gallery
            </Text>
          </Pressable>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Personal</Text>
      <View style={styles.fieldGroup}>
        <ProfileFormField
          label="First name *"
          value={draft?.firstName ?? ''}
          error={errors.firstName}
          onChangeText={(firstName) => onChangeDraft({ firstName })}
        />
        <ProfileFormField
          label="Last name *"
          value={draft?.lastName ?? ''}
          error={errors.lastName}
          onChangeText={(lastName) => onChangeDraft({ lastName })}
        />
        <ProfileFormField
          label="Handle"
          value={draft?.handle ?? ''}
          autoCapitalize="none"
          onChangeText={(handle) => onChangeDraft({ handle })}
        />
        <ProfileFormField
          label="Bio"
          value={draft?.bio ?? ''}
          multiline
          maxLength={PROFILE_BIO_MAX_LENGTH}
          onChangeText={(bio) => onChangeDraft({ bio })}
        />
        <Text style={styles.counter}>
          {(draft?.bio ?? '').length}/{PROFILE_BIO_MAX_LENGTH}
        </Text>
      </View>

      <Text style={styles.sectionLabel}>Campus details</Text>
      <View style={styles.fieldGroup}>
        <ProfileFormField
          label="USN / Student ID *"
          value={draft?.usn ?? ''}
          error={errors.usn}
          onChangeText={(usn) => onChangeDraft({ usn })}
        />
        <ProfileFormField
          label="Department / Branch"
          value={draft?.department ?? ''}
          onChangeText={(department) => onChangeDraft({ department })}
        />
        <ProfileFormField
          label="College Email"
          value={draft?.collegeEmail ?? ''}
          autoCapitalize="none"
          keyboardType="email-address"
          onChangeText={(collegeEmail) => onChangeDraft({ collegeEmail })}
        />
        <ProfileFormField
          label="Graduation year / Batch"
          value={draft?.graduationYear ? String(draft.graduationYear) : ''}
          keyboardType="number-pad"
          onChangeText={(value) => onChangeDraft({ graduationYear: parseGraduationYear(value) })}
        />
        <GlassSelectDropdown
          label="Directory visibility"
          options={VISIBILITY_OPTIONS}
          value={draft?.visibility ?? ProfileVisibility.Campus}
          getOptionLabel={visibilityLabel}
          onChange={(visibility) => onChangeDraft({ visibility })}
        />
        <GlassSelectDropdown
          label="Residency status"
          options={RESIDENCY_OPTIONS}
          value={draft?.residency ?? ResidencyStatus.NotSet}
          getOptionLabel={residencyLabel}
          onChange={(residency) => onChangeDraft({ residency })}
        />
      </View>
    </ProfileDialog>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    pressed: { opacity: 0.75 },
    sectionLabel: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: glass.sectionLabel,
      letterSpacing: 0.6,
      textTransform: 'uppercase',
      marginBottom: 10,
      marginTop: 4,
    },
    photoSection: {
      flexDirection: 'column',
      alignItems: 'stretch',
      alignSelf: 'stretch',
      backgroundColor: glass.fillDeepSoft,
      borderRadius: 16,
      padding: 14,
      marginBottom: 18,
      borderWidth: 1,
      borderColor: glass.borderSheet,
      gap: 14,
      overflow: 'hidden',
    },
    photoTopRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      width: '100%',
    },
    avatarWrap: {
      width: 64,
      height: 64,
      borderRadius: 32,
      borderWidth: 2,
      borderColor: glass.borderAvatarEdit,
      overflow: 'hidden',
      flexShrink: 0,
    },
    avatarWrapMissing: {
      borderColor: glass.borderAvatarMissing,
      borderStyle: 'dashed',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    avatarFallback: {
      width: '100%',
      height: '100%',
      backgroundColor: glass.avatarFallbackMuted,
      alignItems: 'center',
      justifyContent: 'center',
    },
    photoInfo: {
      flex: 1,
      minWidth: 0,
      justifyContent: 'center',
      paddingRight: 4,
    },
    photoTitle: {
      fontSize: 15,
      fontFamily: Typography.bold,
      color: glass.textPrimary,
      marginBottom: 4,
    },
    photoStatus: {
      fontSize: 12,
      fontFamily: Typography.regular,
      color: glass.textCaption,
      lineHeight: 16,
      flexShrink: 1,
    },
    photoButtonsRow: {
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 8,
      width: '100%',
    },
    photoButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      minHeight: 44,
      backgroundColor: glass.buttonDark,
      paddingHorizontal: 10,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: glass.borderButton,
    },
    photoButtonSecondary: {
      backgroundColor: glass.buttonDarkSoft,
    },
    photoButtonText: {
      fontSize: 13,
      fontFamily: Typography.semiBold,
      color: glass.onButtonDark,
      flexShrink: 1,
    },
    photoButtonTextSecondary: {
      color: glass.textSoftStrong,
    },
    fieldGroup: {
      marginBottom: 8,
      padding: 12,
      borderRadius: 14,
      backgroundColor: glass.fillDeepFaint,
      borderWidth: 1,
      borderColor: glass.hairline,
    },
    counter: {
      fontFamily: Typography.regular,
      color: glass.textCounter,
      fontSize: 12,
      marginTop: -6,
      marginBottom: 8,
    },
  });
}
