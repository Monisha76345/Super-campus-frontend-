import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { GlassBlur } from '@/constants/theme';
import { useAppTheme, useThemedStyles } from '@/theme/app-theme';

type GlassBackdropProps = {
  /** Corner radius of the parent card, so the inner rim follows its curve. */
  radius: number;
  style?: StyleProp<ViewStyle>;
};

const BLUR_INTENSITY = Platform.OS === 'ios' ? GlassBlur.intensityIos : GlassBlur.intensityAndroid;

/**
 * Frosted glass layers (blur, tint, inner rim) identical to the Profile glass sheet.
 * Render as the first child of a card with `overflow: 'hidden'` and no background color.
 */
export function GlassBackdrop({ radius, style }: GlassBackdropProps) {
  const styles = useThemedStyles(createStyles);
  const { scheme } = useAppTheme();

  return (
    <View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <BlurView intensity={BLUR_INTENSITY} tint={scheme} style={StyleSheet.absoluteFill} />
      <View style={styles.fill} />
      <View style={[styles.rim, { borderRadius: radius }]} />
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    fill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.surfaceFill,
    },
    rim: {
      ...StyleSheet.absoluteFill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.surfaceRim,
    },
  });
}
