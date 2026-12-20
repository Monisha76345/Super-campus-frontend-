import { type StyleProp, StyleSheet, Text, type TextStyle } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useThemedStyles } from '@/theme/app-theme';

type ProfileFieldErrorProps = {
  message?: string;
  style?: StyleProp<TextStyle>;
};

/**
 * Inline validation message. Renders nothing without a message. Its default negative top margin
 * tucks it under a block that already has a bottom margin (date pickers, skill composer).
 */
export function ProfileFieldError({ message, style }: ProfileFieldErrorProps) {
  const styles = useThemedStyles(createStyles);
  if (!message) return null;
  return (
    <Text style={[styles.error, style]} accessibilityLiveRegion="polite">
      {message}
    </Text>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    error: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: colors.status.error,
      marginTop: -6,
      marginBottom: 10,
    },
  });
}
