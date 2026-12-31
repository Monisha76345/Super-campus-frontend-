import { createContext, ReactNode, useContext, useEffect, useMemo } from 'react';
import {
  cancelAnimation,
  Easing,
  type SharedValue,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import { useAppTheme } from '@/theme/app-theme';

type SkeletonPalette = {
  base: string;
  highlight: string;
};

type SkeletonContextValue = {
  progress: SharedValue<number> | null;
  reducedMotion: boolean;
  palette: SkeletonPalette;
};

const SkeletonContext = createContext<SkeletonContextValue | null>(null);

const SHIMMER_DURATION_MS = 1250;

const LIGHT_SKELETON_PALETTE: SkeletonPalette = {
  base: 'rgba(15, 23, 42, 0.08)',
  highlight: 'rgba(255, 255, 255, 0.65)',
};

const DARK_SKELETON_PALETTE: SkeletonPalette = {
  base: 'rgba(255, 255, 255, 0.08)',
  highlight: 'rgba(255, 255, 255, 0.16)',
};

export type SkeletonProviderProps = {
  children: ReactNode;
  /** Optional custom base color override. */
  baseColor?: string;
  /** Optional custom shimmer highlight color override. */
  highlightColor?: string;
};

/**
 * Provides a single shared Reanimated clock and theme-aware palette so every
 * skeleton placeholder on screen shimmers in sync on the UI thread.
 */
export function SkeletonProvider({ children, baseColor, highlightColor }: SkeletonProviderProps) {
  const { scheme } = useAppTheme();
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (reducedMotion) {
      cancelAnimation(progress);
      progress.value = 0;
      return;
    }

    progress.value = 0;
    progress.value = withRepeat(
      withTiming(1, {
        duration: SHIMMER_DURATION_MS,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      false,
    );

    return () => {
      cancelAnimation(progress);
    };
  }, [progress, reducedMotion]);

  const palette = useMemo<SkeletonPalette>(() => {
    const defaults = scheme === 'light' ? LIGHT_SKELETON_PALETTE : DARK_SKELETON_PALETTE;
    return {
      base: baseColor ?? defaults.base,
      highlight: highlightColor ?? defaults.highlight,
    };
  }, [scheme, baseColor, highlightColor]);

  const value = useMemo<SkeletonContextValue>(
    () => ({ progress, reducedMotion, palette }),
    [progress, reducedMotion, palette],
  );

  return <SkeletonContext.Provider value={value}>{children}</SkeletonContext.Provider>;
}

export function useSkeletonContext(): SkeletonContextValue | null {
  return useContext(SkeletonContext);
}

export function useSkeletonFallbackPalette(): SkeletonPalette {
  const { scheme } = useAppTheme();
  return scheme === 'light' ? LIGHT_SKELETON_PALETTE : DARK_SKELETON_PALETTE;
}
