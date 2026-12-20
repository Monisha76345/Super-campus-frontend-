import type { ComponentProps } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileFieldError } from '@/features/profile/components/profile-field-error';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileFormFieldProps = { label: string; error?: string } & ComponentProps<typeof TextInput>;

/** Labelled glass text input with an inline Zod error underneath. */
export function ProfileFormField({ label, error, multiline, style, ...inputProps }: ProfileFormFieldProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.text.tertiary}
        multiline={multiline}
        style={[styles.input, multiline && styles.multiline, error ? styles.inputError : null, style]}
        {...inputProps}
      />
      <ProfileFieldError message={error} style={styles.error} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    field: { marginBottom: 12 },
    label: {
      fontFamily: Typography.semiBold,
      color: glass.textBody,
      fontSize: 12,
      marginBottom: 6,
    },
    input: {
      borderWidth: 1.5,
      borderColor: glass.borderSheet,
      backgroundColor: glass.fillDeep,
      borderRadius: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      color: glass.textPrimary,
      fontFamily: Typography.regular,
      fontSize: 16,
    },
    inputError: {
      borderColor: colors.border.error,
    },
    multiline: { minHeight: 96, textAlignVertical: 'top' },
    error: { marginTop: 6, marginBottom: 0 },
  });
}
