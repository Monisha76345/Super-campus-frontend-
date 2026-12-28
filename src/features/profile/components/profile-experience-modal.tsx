import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DatePickerField, GlassSelectDropdown } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileDialog } from '@/features/profile/components/profile-dialog';
import { ProfileDialogButton } from '@/features/profile/components/profile-dialog-button';
import { ProfileFieldError } from '@/features/profile/components/profile-field-error';
import { ProfileFormField } from '@/features/profile/components/profile-form-field';
import { ProfileVisibility } from '@/features/profile/constants/profile.constants';
import type { ExperienceFormField, ExperienceInput } from '@/features/profile/types/profile.types';
import { VISIBILITY_OPTIONS, visibilityLabel } from '@/features/profile/utils/profile-labels';
import type { FieldErrors } from '@/lib/validation/field-errors';
import { useThemedStyles } from '@/theme/app-theme';

type ProfileExperienceModalProps = {
  visible: boolean;
  isEditing: boolean;
  draft: ExperienceInput;
  errors: FieldErrors<ExperienceFormField>;
  onChangeDraft: (patch: Partial<ExperienceInput>) => void;
  onSave: () => void;
  onClose: () => void;
};

type CurrentJobOptionProps = {
  label: string;
  selected: boolean;
  onPress: () => void;
};

function CurrentJobOption({ label, selected, onPress }: CurrentJobOptionProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.option, selected && styles.optionSelected]}>
      <View style={styles.radioOuter}>{selected ? <View style={styles.radioInner} /> : null}</View>
      <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{label}</Text>
    </Pressable>
  );
}

/** Add / edit an experience entry, with a Yes / No "currently work here" choice. */
export function ProfileExperienceModal({
  visible,
  isEditing,
  draft,
  errors,
  onChangeDraft,
  onSave,
  onClose,
}: ProfileExperienceModalProps) {
  const styles = useThemedStyles(createStyles);
  const isCurrent = Boolean(draft.current);
  const incomplete = !draft.employer.trim() || !draft.title.trim();

  return (
    <ProfileDialog
      visible={visible}
      onClose={onClose}
      variant="form"
      title={isEditing ? 'Edit experience' : 'Add experience'}>
      <ProfileFormField
        label="Employer"
        value={draft.employer}
        error={errors.employer}
        onChangeText={(employer) => onChangeDraft({ employer })}
      />
      <ProfileFormField
        label="Title"
        value={draft.title}
        error={errors.title}
        onChangeText={(title) => onChangeDraft({ title })}
      />
      <DatePickerField
        label="Start date"
        value={draft.startDate}
        placeholder="YYYY-MM-DD"
        onChangeDate={(startDate) => onChangeDraft({ startDate })}
      />
      <ProfileFieldError message={errors.startDate} />
      <DatePickerField
        label="End date"
        value={draft.endDate}
        disabled={isCurrent}
        placeholder="YYYY-MM-DD"
        onChangeDate={(endDate) => onChangeDraft({ endDate })}
      />
      <ProfileFieldError message={errors.endDate} />
      <View style={styles.currentJobBlock}>
        <Text style={styles.currentJobLabel}>I currently work here</Text>
        <View style={styles.currentJobOptions} accessibilityRole="radiogroup">
          <CurrentJobOption
            label="Yes"
            selected={isCurrent}
            onPress={() => onChangeDraft({ current: true, endDate: undefined })}
          />
          <CurrentJobOption label="No" selected={!isCurrent} onPress={() => onChangeDraft({ current: false })} />
        </View>
      </View>
      <GlassSelectDropdown
        label="Visibility"
        options={VISIBILITY_OPTIONS}
        value={draft.visibility ?? ProfileVisibility.Public}
        getOptionLabel={visibilityLabel}
        onChange={(visibility) => onChangeDraft({ visibility })}
      />
      <View style={styles.actions}>
        <ProfileDialogButton label="Cancel" variant="text" onPress={onClose} />
        <ProfileDialogButton label="Save" onPress={onSave} dimmed={incomplete} />
      </View>
    </ProfileDialog>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    actions: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 16,
      marginTop: 8,
      marginBottom: 18,
    },
    currentJobBlock: {
      marginBottom: 14,
      marginTop: 4,
      padding: 12,
      borderRadius: 14,
      backgroundColor: glass.fillDeepSoft,
      borderWidth: 1,
      borderColor: glass.borderControl,
      gap: 10,
    },
    currentJobLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.textSoft,
    },
    currentJobOptions: {
      flexDirection: 'row',
      gap: 8,
    },
    option: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      minHeight: 44,
      paddingHorizontal: 12,
      borderRadius: 12,
      backgroundColor: glass.fillFaint,
      borderWidth: 1,
      borderColor: glass.borderCard,
    },
    optionSelected: {
      backgroundColor: glass.tintBlueFill,
      borderColor: glass.tintBlueBorderStrong,
    },
    optionText: {
      fontFamily: Typography.medium,
      fontSize: 14,
      color: glass.textOption,
    },
    optionTextSelected: {
      fontFamily: Typography.semiBold,
      color: glass.tintBlueIcon,
    },
    radioOuter: {
      width: 18,
      height: 18,
      borderRadius: 9,
      borderWidth: 2,
      borderColor: glass.iconFaint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioInner: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary.light,
    },
  });
}
