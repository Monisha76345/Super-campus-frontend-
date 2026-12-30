import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAppTheme } from '@/theme/app-theme';

type GreetingBannerProps = {
  userName: string;
  subtitle?: string;
};

const HERO_BLUR = Platform.OS === 'ios' ? 24 : 36;
const MORNING_END_HOUR = 12;
const AFTERNOON_END_HOUR = 17;

export function GreetingBanner({
  userName,
  subtitle = 'Your people. Your campus. Your next step.',
}: GreetingBannerProps) {
  const { scheme, colors } = useAppTheme();
  const isLight = scheme === 'light';
  const glass = colors.campusGlass;
  const styles = createStyles(colors, isLight);
  const timeGreeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < MORNING_END_HOUR) return 'GOOD MORNING,';
    if (hour < AFTERNOON_END_HOUR) return 'GOOD AFTERNOON,';
    return 'GOOD EVENING,';
  }, []);

  return (
    <View style={styles.card}>
      <Image
        source={require('../../../../assets/images/campus-hero.png')}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        contentPosition={{ top: '20%', left: '50%' }}
      />
      <BlurView intensity={HERO_BLUR} tint="dark" style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={
          isLight
            ? ['rgba(46, 51, 144, 0.55)', 'rgba(57, 64, 171, 0.72)', 'rgba(46, 51, 144, 0.92)']
            : glass.heroOverlay
        }
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <View style={styles.contentRow}>
        <View style={styles.leftColumn}>
          <Text style={styles.salutation}>{timeGreeting}</Text>
          <Text style={styles.userName} numberOfLines={1}>
            {userName}
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>

        <View style={styles.mottoCard}>
          <LinearGradient
            colors={glass.mottoBadgeGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <View style={styles.sparkleRow}>
            <Ionicons name="sparkles" size={11} color={colors.accent.amber} />
            <Text style={styles.mottoSuper}>SUPER</Text>
          </View>
          <Text style={styles.mottoText}>Learn</Text>
          <Text style={styles.mottoText}>Build</Text>
          <Text style={[styles.mottoText, styles.mottoAccent]}>Belong</Text>
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ColorTokens, isLight: boolean) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      height: 196,
      borderRadius: 28,
      overflow: 'hidden',
      justifyContent: 'flex-end',
      borderWidth: isLight ? 1.5 : 1,
      borderColor: isLight ? 'rgba(49, 52, 145, 0.35)' : glass.modalBorder,
      boxShadow: glass.shadowModal,
      marginTop: 4,
      marginBottom: 14,
    },
    contentRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      paddingHorizontal: 20,
      paddingBottom: 20,
      paddingTop: 24,
    },
    leftColumn: {
      flex: 1,
      paddingRight: 12,
    },
    salutation: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: glass.onImageAccent,
      letterSpacing: 1.3,
      marginBottom: 4,
    },
    userName: {
      fontFamily: Typography.black,
      fontSize: 28,
      color: glass.onImage,
      letterSpacing: -0.5,
      marginBottom: 5,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.onImageMuted,
      lineHeight: 17,
      maxWidth: 220,
    },
    mottoCard: {
      borderWidth: 1,
      borderColor: glass.mottoBadgeBorder,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 11,
      overflow: 'hidden',
      transform: [{ rotate: '3deg' }],
      boxShadow: glass.shadowMottoBadge,
    },
    sparkleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      marginBottom: 3,
    },
    mottoSuper: {
      fontFamily: Typography.black,
      fontSize: 8,
      color: colors.accent.amber,
      letterSpacing: 1.1,
    },
    mottoText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontStyle: 'italic',
      color: glass.onImage,
      textAlign: 'center',
      lineHeight: 16,
    },
    mottoAccent: {
      color: glass.onImageAccent,
      textDecorationLine: 'underline',
    },
  });
}
