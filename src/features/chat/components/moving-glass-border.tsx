import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useMemo, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import type { ColorTokens } from '@/constants/colors';
import { MOVING_GLASS_BORDER } from '@/features/chat/constants/inbox-glass.constants';
import { useColors } from '@/theme/app-theme';

type MovingGlassBorderProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Thickness of the moving line only */
  borderWidth?: number;
  durationMs?: number;
  /** Outer corner radius; the center mask defaults to one point less so it sits inside the rim. */
  radius?: number;
  innerRadius?: number;
};

/**
 * Thin animated rim only.
 * An opaque center mask blocks the spin gradient from tinting content inside.
 */
export function MovingGlassBorder({
  children,
  style,
  contentStyle,
  borderWidth = MOVING_GLASS_BORDER.borderWidth,
  durationMs = MOVING_GLASS_BORDER.durationMs,
  radius = MOVING_GLASS_BORDER.radius,
  innerRadius = radius - MOVING_GLASS_BORDER.borderWidth,
}: MovingGlassBorderProps) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const rotation = useSharedValue(0);
  const { sweepFaint, sweepBright, sweepCore } = colors.chatGlass;

  useEffect(() => {
    rotation.value = withRepeat(
      withTiming(MOVING_GLASS_BORDER.fullTurnDegrees, { duration: durationMs, easing: Easing.linear }),
      -1,
      false,
    );
  }, [durationMs, rotation]);

  const spinStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <View style={[styles.outer, { borderRadius: radius }, style]}>
      <View style={[styles.staticRim, { borderRadius: radius }]} pointerEvents="none" />

      <Animated.View style={[styles.spinLayer, spinStyle]} pointerEvents="none">
        <LinearGradient
          colors={[
            'transparent',
            'transparent',
            sweepFaint,
            sweepBright,
            sweepCore,
            sweepFaint,
            'transparent',
            'transparent',
          ]}
          locations={MOVING_GLASS_BORDER.sweepLocations}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      {/* Covers the center so the sweep never tints content — only the rim gap shows it */}
      <View
        pointerEvents="none"
        style={[
          styles.centerMask,
          { top: borderWidth, right: borderWidth, bottom: borderWidth, left: borderWidth, borderRadius: innerRadius },
        ]}
      />

      <View style={[styles.inner, { margin: borderWidth, borderRadius: innerRadius }, contentStyle]}>{children}</View>
    </View>
  );
}

function createStyles(colors: ColorTokens) {
  return StyleSheet.create({
    outer: {
      overflow: 'hidden',
      backgroundColor: 'transparent',
    },
    staticRim: {
      ...StyleSheet.absoluteFill,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: colors.chatGlass.rimStatic,
    },
    spinLayer: {
      position: 'absolute',
      width: '240%',
      height: '240%',
      top: '-70%',
      left: '-70%',
    },
    centerMask: {
      position: 'absolute',
      backgroundColor: colors.chatGlass.rimMask,
    },
    inner: {
      flexGrow: 1,
      overflow: 'hidden',
      backgroundColor: 'transparent',
    },
  });
}
