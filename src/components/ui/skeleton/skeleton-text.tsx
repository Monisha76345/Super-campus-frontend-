import { type ComponentRef, forwardRef } from 'react';
import { type DimensionValue, StyleSheet, View, type ViewProps } from 'react-native';

import { SkeletonBox } from '@/components/ui/skeleton/skeleton-box';

export type SkeletonTextProps = ViewProps & {
  lines?: number;
  lineHeight?: number;
  gap?: number;
  lastLineWidth?: DimensionValue;
  borderRadius?: number;
};

/** Multi-line text skeleton placeholder with a shorter trailing line. */
export const SkeletonText = forwardRef<ComponentRef<typeof View>, SkeletonTextProps>(function SkeletonText(
  { lines = 3, lineHeight = 13, gap = 8, lastLineWidth = '62%', borderRadius = 6, style, ...rest },
  ref,
) {
  return (
    <View ref={ref} style={[styles.stack, { gap }, style]} {...rest}>
      {Array.from({ length: lines }).map((_, index) => {
        const isLast = lines > 1 && index === lines - 1;
        return (
          <SkeletonBox
            key={index}
            width={isLast ? lastLineWidth : '100%'}
            height={lineHeight}
            borderRadius={borderRadius}
          />
        );
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  stack: {
    width: '100%',
  },
});
