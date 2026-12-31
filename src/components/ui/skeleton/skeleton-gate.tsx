import { ReactNode } from 'react';
import { StyleProp, StyleSheet, ViewStyle } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { SkeletonProvider } from '@/components/ui/skeleton/skeleton-context';
import { useDelayedLoading } from '@/hooks/use-delayed-loading';

export type SkeletonGateProps = {
  /** True only while initial data is loading (e.g. `isLoading && !data`). */
  isLoading: boolean;
  /** Screen-specific mirror skeleton to render while loading. */
  skeleton: ReactNode;
  children: ReactNode;
  /** Set `true` to show the skeleton immediately with no anti-flicker delay (default `false`). */
  immediate?: boolean;
  style?: StyleProp<ViewStyle>;
};

/**
 * Coordinates the transition between an API loading skeleton and loaded content:
 * wraps the skeleton in a single synced `SkeletonProvider` and fades content in
 * once the request settles.
 */
export function SkeletonGate({
  isLoading,
  skeleton,
  children,
  immediate = false,
  style,
}: SkeletonGateProps) {
  const showSkeleton = useDelayedLoading(isLoading, {
    delayMs: immediate ? 0 : 120,
    minVisibleMs: 260,
  });

  if (showSkeleton || isLoading) {
    if (!showSkeleton) {
      // Within the initial 120ms grace window: render nothing so ultra-fast responses don't flash.
      return null;
    }
    return <SkeletonProvider>{skeleton}</SkeletonProvider>;
  }

  return (
    <Animated.View entering={FadeIn.duration(200)} style={[styles.content, style]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
