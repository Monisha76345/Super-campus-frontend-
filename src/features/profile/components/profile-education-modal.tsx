import { StyleSheet, View } from 'react-native';

import { DatePickerField, GlassSelectDropdown } from '@/components/ui';
import { ProfileDialog } from '@/features/profile/components/profile-dialog';
import { ProfileDialogButton } from '@/features/profile/components/profile-dialog-button';
import { ProfileFieldError } from '@/features/profile/components/profile-field-error';
import { ProfileFormField } from '@/features/profile/components/profile-form-field';
import { ProfileVisibility } from '@/features/profile/constants/profile.constants';
import type { EducationFormField, EducationInput } from '@/features/profile/types/profile.types';
import { VISIBILITY_OPTIONS, visibilityLabel } from '@/features/profile/utils/profile-labels';
import type { FieldErrors } from '@/lib/validation/field-errors';

type ProfileEducationModalProps = {
  visible: boolean;
  isEditing: boolean;
  draft: EducationInput;
  errors: FieldErrors<EducationFormField>;
  onChangeDraft: (patch: Partial<EducationInput>) => void;
  onSave: () => void;
  onClose: () => void;
};

/** Add / edit an education entry. */
export function ProfileEducationModal({
  visible,
  isEditing,
  draft,
  errors,
  onChangeDraft,
  onSave,
  onClose,
}: ProfileEducationModalProps) {
  const incomplete = !draft.school.trim() || !draft.degree.trim();

  return (
    <ProfileDialog
      visible={visible}
      onClose={onClose}
      variant="form"
      title={isEditing ? 'Edit education' : 'Add education'}>
      <ProfileFormField
        label="School"
        value={draft.school}
        error={errors.school}
        onChangeText={(school) => onChangeDraft({ school })}
      />
      <ProfileFormField
        label="Degree"
        value={draft.degree}
        error={errors.degree}
        onChangeText={(degree) => onChangeDraft({ degree })}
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
        placeholder="YYYY-MM-DD"
        onChangeDate={(endDate) => onChangeDraft({ endDate })}
      />
      <ProfileFieldError message={errors.endDate} />
      <GlassSelectDropdown
        label="Visibility"
        options={VISIBILITY_OPTIONS}
        value={draft.visibility ?? ProfileVisibility.Campus}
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

const styles = StyleSheet.create({
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 16,
    marginTop: 8,
    marginBottom: 18,
  },
});
