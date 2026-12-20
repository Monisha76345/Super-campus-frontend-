import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { ProfileDialog } from '@/features/profile/components/profile-dialog';
import { ProfileDialogButton } from '@/features/profile/components/profile-dialog-button';
import { THEME_OPTIONS, themeDetail, themeLabel } from '@/features/profile/utils/profile-labels';
import { useColors, useThemedStyles } from '@/theme/app-theme';
import type { AppTheme } from '@/theme/theme-preference.constants';

type ProfileThemeModalProps = {
  visible: boolean;
  onClose: () => void;
  preference: AppTheme;
  onSelect: (theme: AppTheme) => void;
};

/** Appearance picker (Light / Dark / System). */
export function ProfileThemeModal({ visible, onClose, preference, onSelect }: ProfileThemeModalProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();

  return (
    <ProfileDialog visible={visible} onClose={onClose} title="Appearance">
      {THEME_OPTIONS.map((option) => {
        const selected = preference === option;
        return (
          <Pressable
            key={option}
            accessibilityRole="radio"
            accessibilityLabel={themeLabel(option)}
            accessibilityState={{ selected }}
            onPress={() => onSelect(option)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <Ionicons
              name={selected ? 'radio-button-on' : 'radio-button-off'}
              size={20}
              color={selected ? colors.primary.light : colors.text.secondary}
            />
            <View style={styles.copy}>
              <Text style={styles.title}>{themeLabel(option)}</Text>
              <Text style={styles.meta}>{themeDetail(option)}</Text>
            </View>
          </Pressable>
        );
      })}
      <ProfileDialogButton label="Done" variant="block" onPress={onClose} />
    </ProfileDialog>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
    pressed: { opacity: 0.75 },
    copy: { flex: 1, minWidth: 0 },
    title: {
      fontFamily: Typography.bold,
      color: glass.textPrimary,
      fontSize: 16,
    },
    meta: {
      fontFamily: Typography.regular,
      color: glass.textMeta,
      fontSize: 13,
      marginTop: 2,
    },
  });
}
