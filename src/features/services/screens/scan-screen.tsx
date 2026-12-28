import { StyleSheet, Text, View } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { CampusScreen } from '@/layouts';
import { useThemedStyles } from '@/theme/app-theme';

export function ScanScreen() {
  const styles = useThemedStyles(createStyles);
  return (
    <CampusScreen title="Scan" subtitle="Scan a Sports entry pass or the campus gate." activeTab="home">
      <View style={styles.finder}>
        <Text style={styles.finderMark}>QR</Text>
        <Text style={styles.finderText}>Point the camera at a campus QR code</Text>
      </View>
    </CampusScreen>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    finder: {
      height: 280,
      borderRadius: 28,
      borderWidth: 1.5,
      borderColor: Colors.primary.light,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.background.surface,
      gap: 16,
      padding: 24,
    },
    finderMark: {
      fontFamily: Typography.bold,
      color: Colors.primary.cyan,
      fontSize: 42,
      letterSpacing: 4,
    },
    finderText: {
      fontFamily: Typography.regular,
      color: Colors.text.secondary,
      textAlign: 'center',
      fontSize: 14,
    },
  });
}
