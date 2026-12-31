import { type ComponentRef, forwardRef, useCallback } from 'react';
import { type DimensionValue, type LayoutChangeEvent, StyleSheet, View, type ViewProps } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import { useSkeletonContext, useSkeletonFallbackPalette } from '@/components/ui/skeleton/skeleton-context';

export type SkeletonBoxProps = ViewProps & {
  width?: DimensionValue;
  height: DimensionValue;
  borderRadius?: number;
};

/**
 * Animated shimmer placeholder box. Automatically syncs with an ancestor
 * `SkeletonProvider` when present, and falls back to a static muted block
 * if rendered standalone or when reduced motion is enabled.
 */
export const SkeletonBox = forwardRef<ComponentRef<typeof View>, SkeletonBoxProps>(function SkeletonBox(
  { width = '100%', height, borderRadius = 8, style, onLayout, ...rest },
  ref,
) {
  const context = useSkeletonContext();
  const fallbackPalette = useSkeletonFallbackPalette();
  const palette = context?.palette ?? fallbackPalette;
  const reducedMotion = context?.reducedMotion ?? false;
  const progress = context?.progress ?? null;

  const measuredWidth = useSharedValue(typeof width === 'number' ? width : 0);

  const handleLayout = useCallback(
    (event: LayoutChangeEvent) => {
      measuredWidth.value = event.nativeEvent.layout.width;
      onLayout?.(event);
    },
    [measuredWidth, onLayout],
  );

  const shimmerStyle = useAnimatedStyle(() => {
    if (!progress || reducedMotion || measuredWidth.value <= 0) {
      return { opacity: 0 };
    }
    const w = measuredWidth.value;
    const translateX = interpolate(progress.value, [0, 1], [-w, w]);
    return {
      opacity: 1,
      transform: [{ translateX }],
    };
  });

  return (
    <View
      ref={ref}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      onLayout={handleLayout}
      style={[
        styles.container,
        {
          width,
          height,
          borderRadius,
          backgroundColor: palette.base,
        },
        style,
      ]}
      {...rest}
    >
      {progress && !reducedMotion ? (
        <Animated.View style={[StyleSheet.absoluteFill, shimmerStyle]}>
          <LinearGradient
            colors={['transparent', palette.highlight, 'transparent']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
      ) : null}
    </View>
  );
});

export type SkeletonCircleProps = Omit<SkeletonBoxProps, 'width' | 'height' | 'borderRadius'> & {
  size: number;
};

/** Circular skeleton placeholder (avatars, story rings, icon badges). */
export const SkeletonCircle = forwardRef<ComponentRef<typeof View>, SkeletonCircleProps>(function SkeletonCircle(
  { size, style, ...rest },
  ref,
) {
  return <SkeletonBox ref={ref} width={size} height={size} borderRadius={size / 2} style={style} {...rest} />;
});

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
});
