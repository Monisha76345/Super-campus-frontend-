import { Pressable, StyleSheet, Text } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useThemedStyles } from '@/theme/app-theme';

type ProfileDialogButtonVariant = 'pill' | 'block' | 'footerPrimary' | 'footerSecondary' | 'text';

type ProfileDialogButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ProfileDialogButtonVariant;
  /** Looks inactive but stays pressable so validation can explain what is missing. */
  dimmed?: boolean;
};

const SECONDARY_VARIANTS: readonly ProfileDialogButtonVariant[] = ['footerSecondary', 'text'];

/** Save / Cancel / Done buttons used inside profile dialogs. */
export function ProfileDialogButton({ label, onPress, variant = 'pill', dimmed = false }: ProfileDialogButtonProps) {
  const styles = useThemedStyles(createStyles);
  const isSecondary = SECONDARY_VARIANTS.includes(variant);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={variant === 'text' ? 8 : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles[variant], dimmed && styles.dimmed, pressed && styles.pressed]}>
      <Text style={isSecondary ? styles.secondaryText : styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.profileGlass;
  return StyleSheet.create({
    pill: {
      backgroundColor: glass.buttonDark,
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: glass.borderButton,
    },
    block: {
      alignSelf: 'stretch',
      alignItems: 'center',
      marginTop: 4,
      backgroundColor: glass.buttonDark,
      borderRadius: 16,
      paddingHorizontal: 18,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: glass.borderButton,
    },
    footerPrimary: {
      flex: 1.35,
      minHeight: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.buttonDark,
      borderWidth: 1,
      borderColor: glass.borderButton,
    },
    footerSecondary: {
      flex: 1,
      minHeight: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.fillFaint,
      borderWidth: 1,
      borderColor: glass.borderControl,
    },
    text: {},
    dimmed: { opacity: 0.45 },
    pressed: { opacity: 0.75 },
    primaryText: {
      fontFamily: Typography.bold,
      color: glass.onButtonDark,
      fontSize: 15,
    },
    secondaryText: {
      fontFamily: Typography.semiBold,
      color: glass.textSoft,
      fontSize: 15,
    },
  });
}
