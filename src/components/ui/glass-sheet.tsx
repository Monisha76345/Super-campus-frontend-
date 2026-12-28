import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { GlassBackdrop } from '@/components/ui/glass-backdrop';
import type { ColorTokens } from '@/constants/colors';
import { GlassSheetLayout } from '@/constants/theme';
import { useThemedStyles } from '@/theme/app-theme';

type GlassSheetProps = {
  children: ReactNode;
  /** Outer sheet overrides (margins, flex). */
  style?: StyleProp<ViewStyle>;
  /** Inner padding overrides. */
  contentStyle?: StyleProp<ViewStyle>;
};

/** The large frosted container used by Profile, Home and Discover to hold their cards. */
export function GlassSheet({ children, style, contentStyle }: GlassSheetProps) {
  const styles = useThemedStyles(createStyles);

  return (
    <View style={[styles.sheet, style]}>
      <GlassBackdrop radius={GlassSheetLayout.radius} />
      <View style={[styles.body, contentStyle]}>{children}</View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    sheet: {
      marginHorizontal: GlassSheetLayout.screenInset,
      borderRadius: GlassSheetLayout.radius,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.surfaceBorder,
      boxShadow: glass.shadowSurface,
    },
    body: {
      paddingTop: GlassSheetLayout.paddingTop,
      paddingHorizontal: GlassSheetLayout.paddingHorizontal,
      paddingBottom: GlassSheetLayout.paddingBottom,
    },
  });
}
