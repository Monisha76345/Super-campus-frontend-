import { StyleSheet, Text, View } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useThemedStyles } from '@/theme/app-theme';

type BannerProps = {
  kicker: string;
  title: string;
  body: string;
};

export function Banner({ kicker, title, body }: BannerProps) {
  const styles = useThemedStyles(createStyles);
  return (
    <View style={styles.banner}>
      <Text style={styles.kicker}>{kicker}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    banner: {
      backgroundColor: Colors.background.elevated,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: Colors.border.glow,
      padding: 18,
      marginBottom: 16,
    },
    kicker: {
      fontFamily: Typography.semiBold,
      color: Colors.primary.lavender,
      fontSize: 11,
      letterSpacing: 1.2,
      marginBottom: 6,
    },
    title: {
      fontFamily: Typography.bold,
      color: Colors.text.primary,
      fontSize: 20,
      marginBottom: 6,
    },
    body: {
      fontFamily: Typography.regular,
      color: Colors.text.secondary,
      fontSize: 14,
      lineHeight: 20,
    },
  });
}
