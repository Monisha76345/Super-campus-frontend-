import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import type { SocialProvider } from '@/features/auth/types/auth.types';
import { useColors } from '@/theme/app-theme';

type SocialLoginRowProps = {
  onGooglePress?: () => void;
  loadingProvider?: SocialProvider | null;
  disabled?: boolean;
};

export function SocialLoginRow({
  onGooglePress,
  loadingProvider = null,
  disabled = false,
}: SocialLoginRowProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const isBusy = disabled || loadingProvider !== null;

  return (
    <View style={styles.container}>
      <Pressable
        disabled={isBusy}
        onPress={onGooglePress}
        style={({ pressed }) => [styles.button, pressed && !isBusy && styles.pressed, isBusy && styles.disabled]}
        accessibilityRole="button"
        accessibilityLabel="Sign in with Google">
        {loadingProvider === 'google' ? (
          <ActivityIndicator size="small" color={Colors.text.primary} style={styles.icon} />
        ) : (
          <Ionicons name="logo-google" size={18} color="#EA4335" style={styles.icon} />
        )}
        <Text style={styles.buttonText}>Continue with Google</Text>
      </Pressable>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      marginTop: 18,
    },
    button: {
      flex: 1,
      height: 48,
      borderRadius: 14,
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.8,
      borderColor: Colors.primary.main,
    },
    disabled: {
      opacity: 0.6,
    },
    icon: {
      marginRight: 8,
    },
    buttonText: {
      fontFamily: Typography.semiBold,
      color: Colors.text.primary,
      fontSize: 14,
      fontWeight: '600',
    },
  });
}
