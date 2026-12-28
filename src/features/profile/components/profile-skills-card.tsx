import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileFieldError } from '@/features/profile/components/profile-field-error';
import { ProfileSectionCard } from '@/features/profile/components/profile-section-card';
import type { SkillEntry } from '@/features/profile/types/profile.types';
import { skillsSubtitle } from '@/features/profile/utils/profile-display';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileSkillsCardProps = {
  skills: SkillEntry[];
  /** Suggested skills not yet on the profile. */
  suggestions: readonly string[];
  draft: string;
  error?: string;
  onChangeDraft: (value: string) => void;
  onAdd: (name: string) => void;
  onRemove: (skillId: string) => void;
};

/** Skills card: square tags, `+ suggestion` chips and an "Add a skill" composer. */
export function ProfileSkillsCard({
  skills,
  suggestions,
  draft,
  error,
  onChangeDraft,
  onAdd,
  onRemove,
}: ProfileSkillsCardProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;
  const ready = draft.trim().length > 0;

  return (
    <ProfileSectionCard icon="flash-outline" title="Skills" subtitle={skillsSubtitle(skills.length)}>
      {skills.length ? (
        <View style={styles.tagWrap}>
          {skills.map((skill) => (
            <View key={skill.id} style={styles.tag}>
              <Text style={styles.tagText} numberOfLines={1}>
                {skill.name}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove ${skill.name}`}
                hitSlop={8}
                onPress={() => onRemove(skill.id)}
                style={styles.tagClose}>
                <Ionicons name="close" size={14} color={glass.textOption} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.suggestionWrap}>
        {suggestions.map((suggestion) => (
          <Pressable
            key={suggestion}
            accessibilityRole="button"
            accessibilityLabel={`Add ${suggestion}`}
            onPress={() => onAdd(suggestion)}
            style={({ pressed }) => [styles.suggestion, pressed && styles.pressed]}>
            <Text style={styles.suggestionText}>+ {suggestion}</Text>
          </Pressable>
        ))}
      </View>

      <View style={styles.composerRow}>
        <TextInput
          value={draft}
          onChangeText={onChangeDraft}
          onSubmitEditing={() => onAdd(draft)}
          placeholder="Add a skill"
          placeholderTextColor={glass.placeholder}
          accessibilityLabel="Add a skill"
          returnKeyType="done"
          style={styles.composerInput}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add skill"
          accessibilityState={{ disabled: !ready }}
          disabled={!ready}
          onPress={() => onAdd(draft)}
          style={[styles.composerButton, ready && styles.composerButtonActive]}>
          <Text style={[styles.composerButtonText, ready && styles.composerButtonTextActive]}>Add</Text>
        </Pressable>
      </View>
      <ProfileFieldError message={error} />
    </ProfileSectionCard>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    pressed: { opacity: 0.75 },
    tagWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 10,
      marginTop: 8,
    },
    tag: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      maxWidth: '100%',
      backgroundColor: glass.tagFill,
      borderWidth: 1,
      borderColor: glass.borderButton,
      borderRadius: 4,
      paddingLeft: 10,
      paddingRight: 6,
      paddingVertical: 6,
      minHeight: 32,
    },
    tagText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.tagText,
      flexShrink: 1,
      maxWidth: 160,
    },
    tagClose: {
      width: 22,
      height: 22,
      borderRadius: 3,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.fillChip,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderControl,
    },
    suggestionWrap: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginBottom: 12,
    },
    suggestion: {
      borderWidth: 1,
      borderColor: glass.borderButton,
      borderRadius: 4,
      paddingHorizontal: 10,
      paddingVertical: 7,
      backgroundColor: glass.fillDeepFaint,
    },
    suggestionText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.textSoft,
    },
    composerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginBottom: 12,
    },
    composerInput: {
      flex: 1,
      borderWidth: 1,
      borderColor: glass.border,
      backgroundColor: glass.fillDeepSoft,
      borderRadius: 6,
      paddingHorizontal: 12,
      paddingVertical: 10,
      color: glass.textPrimary,
      fontFamily: Typography.regular,
      fontSize: 13.5,
    },
    composerButton: {
      backgroundColor: glass.buttonDarkSoft,
      borderRadius: 6,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderWidth: 1,
      borderColor: glass.borderButton,
      minHeight: 42,
      justifyContent: 'center',
    },
    composerButtonActive: {
      backgroundColor: glass.buttonDark,
    },
    composerButtonText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.textDisabled,
    },
    composerButtonTextActive: {
      color: glass.onButtonDark,
    },
  });
}
