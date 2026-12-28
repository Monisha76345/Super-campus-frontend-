import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProjectSubSheet } from '@/features/projects/components/project-sub-sheet';
import { useProjectActions } from '@/features/projects/hooks/use-project-actions';
import { applicationFormSchema } from '@/features/projects/schemas/project.schema';
import type { Project } from '@/features/projects/types/project.types';
import { errorMessage } from '@/lib/api/error-message';
import { type FieldErrors, fieldErrors } from '@/lib/validation/field-errors';
import { useColors } from '@/theme/app-theme';

const MESSAGE_INPUT_HEIGHT = 90;

type ProjectApplySheetProps = {
  project: Project;
  initialRole: string;
  supportId: string;
  onClose: () => void;
};

export function ProjectApplySheet({ project, initialRole, supportId, onClose }: ProjectApplySheetProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const { apply } = useProjectActions();

  const [role, setRole] = useState(initialRole);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<FieldErrors<'roleApplied'>>({});
  const leadName = project.creatorName || 'the project lead';

  const handleSubmit = async () => {
    const parsed = applicationFormSchema.safeParse({ roleApplied: role, supportId, message });
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    setErrors({});
    try {
      await apply.mutate(project.id, parsed.data);
      onClose();
      showAlert(
        'Application Sent',
        `Your application for "${parsed.data.roleApplied}" has been submitted to ${leadName}.`,
        'success',
      );
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Could not submit application.'), 'error');
    }
  };

  return (
    <ProjectSubSheet
      title="Apply for Project Role"
      subtitle={`Send your profile and statement of interest to ${leadName}.`}
      onClose={onClose}
    >
      <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.fieldLabel}>Role you are applying for</Text>
        <TextInput
          style={styles.inputField}
          value={role}
          onChangeText={setRole}
          placeholder="e.g. Frontend Developer, ML Researcher"
          placeholderTextColor={Colors.text.tertiary}
        />
        {errors.roleApplied ? <Text style={styles.errorText}>{errors.roleApplied}</Text> : null}

        <Text style={styles.fieldLabel}>Message / Relevant Experience</Text>
        <TextInput
          style={[styles.inputField, styles.messageInput]}
          value={message}
          onChangeText={setMessage}
          placeholder="Why are you interested? Mention your relevant tech stack or experience..."
          placeholderTextColor={Colors.text.tertiary}
          multiline
        />

        <Pressable
          accessibilityRole="button"
          style={styles.confirmApplyBtn}
          onPress={handleSubmit}
          disabled={apply.isPending}
        >
          {apply.isPending ? (
            <ActivityIndicator size="small" color={Colors.text.onBrand} />
          ) : (
            <Text style={styles.confirmApplyBtnText}>Submit Application</Text>
          )}
        </Pressable>
      </ScrollView>
    </ProjectSubSheet>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    messageInput: {
      height: MESSAGE_INPUT_HEIGHT,
      textAlignVertical: 'top',
    },
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.error,
      marginTop: -8,
      marginBottom: 10,
    },
    fieldLabel: {
      fontFamily: Typography.bold,
      fontSize: 12.5,
      color: Colors.text.secondary,
      marginBottom: 6,
    },
    inputField: {
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.card,
      borderRadius: 12,
      padding: 12,
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.primary,
      marginBottom: 14,
    },
    confirmApplyBtn: {
      backgroundColor: Colors.primary.main,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 13,
      borderRadius: 14,
    },
    confirmApplyBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: '700',
      color: Colors.text.onBrand,
    },
  });
}
