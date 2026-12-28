import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';

import { GlassSheet } from '@/components/ui';

type ProfileGlassSheetProps = {
  /** Space kept below the sheet so it clears the floating tab bar. */
  bottomClearance: number;
  children: ReactNode;
};

/** The single large frosted container holding every profile section card. */
export function ProfileGlassSheet({ bottomClearance, children }: ProfileGlassSheetProps) {
  return <GlassSheet style={[styles.sheet, { marginBottom: bottomClearance }]}>{children}</GlassSheet>;
}

const styles = StyleSheet.create({
  sheet: {
    marginTop: -6,
  },
});
