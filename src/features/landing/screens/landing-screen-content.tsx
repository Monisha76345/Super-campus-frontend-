import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useEffectEvent, useRef } from 'react';
import { type GestureResponderEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAuthSession } from '@/features/auth';
import { Typography } from '@/constants/fonts';
import { LandingHero } from '@/features/landing/components/landing-hero';

/**
 * Opening screen: animated emblem, Super Campus title,
 * and direct referral link / invite code entrance.
 */
const SPLASH_DURATION_MS = 2400;

export function LandingScreenContent() {
  const router = useRouter();
  const { user, isReady } = useAuthSession();
  const hasNavigated = useRef(false);

  const proceed = () => {
    if (hasNavigated.current || !isReady) {
      return;
    }
    hasNavigated.current = true;
    if (user) {
      router.replace('/home');
    } else {
      router.replace('/login');
    }
  };

  const onSplashTimeout = useEffectEvent(proceed);

  const openReferral = (e?: GestureResponderEvent) => {
    e?.stopPropagation?.();
    if (hasNavigated.current) return;
    hasNavigated.current = true;
    router.replace('/(auth)/login?openReferral=true');
  };

  useEffect(() => {
    if (!isReady) return;
    const timer = setTimeout(onSplashTimeout, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [isReady]);

  return (
    <Pressable onPress={proceed} style={styles.container}>
      <LandingHero />

      <View style={styles.footerWrapper}>
        <Pressable
          onPress={openReferral}
          style={({ pressed }) => [styles.referralPill, pressed && styles.pressed]}
          hitSlop={{ top: 8, bottom: 8, left: 12, right: 12 }}>
          <View style={styles.iconCircle}>
            <Ionicons name="gift" size={13} color="#38BDF8" />
          </View>
          <Text style={styles.referralText}>Have a referral code or invite link?</Text>
          <Ionicons name="chevron-forward" size={14} color="#38BDF8" />
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 40,
    paddingBottom: 24,
  },
  footerWrapper: {
    width: '100%',
    alignItems: 'center',
    marginTop: 20,
  },
  referralPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    shadowColor: '#38BDF8',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
  iconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  referralText: {
    fontFamily: Typography.medium,
    fontSize: 12.5,
    color: '#F8FAFC',
    letterSpacing: 0.2,
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.98 }],
  },
});
