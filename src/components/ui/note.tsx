import { StyleSheet, Text } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useThemedStyles } from '@/theme/app-theme';

type NoteProps = {
  children: string;
};

export function Note({ children }: NoteProps) {
  const styles = useThemedStyles(createStyles);
  return <Text style={styles.note}>{children}</Text>;
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    note: {
      fontFamily: Typography.regular,
      color: Colors.text.secondary,
      fontSize: 13,
      lineHeight: 18,
      marginBottom: 14,
    },
  });
}
