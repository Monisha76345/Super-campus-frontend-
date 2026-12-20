import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type ProfileAddButtonProps = {
  accessibilityLabel: string;
  onPress: () => void;
};

/** Dark `+ Add` pill on the right of a section card title. */
export function ProfileAddButton({ accessibilityLabel, onPress }: ProfileAddButtonProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().profileGlass;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
      <Ionicons name="add" size={15} color={glass.onButtonDarkMuted} />
      <Text style={styles.text}>Add</Text>
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    button: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      borderWidth: 1,
      borderColor: glass.border,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: glass.buttonDark,
    },
    pressed: { opacity: 0.75 },
    text: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: glass.onButtonDark,
    },
  });
}
