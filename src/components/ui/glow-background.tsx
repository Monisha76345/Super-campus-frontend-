import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';

import { GlowGradientLocations } from '@/constants/theme';
import { useColors } from '@/theme/app-theme';

/** Full-screen navy → cobalt glass gradient shared by Profile, Home, Discover, Inbox and Connect. */
export function GlowBackground() {
  const glass = useColors().campusGlass;

  return (
    <LinearGradient
      colors={glass.gradient}
      locations={GlowGradientLocations}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    />
  );
}
