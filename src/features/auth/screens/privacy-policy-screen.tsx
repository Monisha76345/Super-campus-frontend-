import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Card } from '@/components/ui';
import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useColors } from '@/theme/app-theme';

import {
  PRIVACY_POLICY_INTRO,
  PRIVACY_POLICY_META,
  PRIVACY_POLICY_SECTIONS,
} from '@/features/auth/constants/privacy-policy.constants';

export function PrivacyPolicyScreen() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const router = useRouter();

  return (
    <Animated.View entering={FadeInDown.duration(420).springify().damping(16)} style={styles.container}>
      <Pressable
        onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(auth)/login');
          }
        }}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Go back to login">
        <Ionicons name="chevron-back" size={20} color={Colors.primary.cyan} />
        <Text style={styles.backText}>Back to login</Text>
      </Pressable>

      <Text style={styles.title}>Privacy Policy</Text>
      <Text style={styles.meta}>
        {PRIVACY_POLICY_META.appName} · Effective {PRIVACY_POLICY_META.effectiveDate}
        {'\n'}Last updated {PRIVACY_POLICY_META.lastUpdated}
      </Text>

      <Card style={styles.card}>
        {PRIVACY_POLICY_INTRO.map((paragraph) => (
          <Text key={paragraph.slice(0, 40)} style={styles.body}>
            {paragraph}
          </Text>
        ))}

        {PRIVACY_POLICY_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.paragraphs?.map((paragraph) => (
              <Text key={paragraph.slice(0, 48)} style={styles.body}>
                {paragraph}
              </Text>
            ))}
            {section.bullets?.map((item) => (
              <View key={item} style={styles.bulletRow}>
                <Text style={styles.bulletDot}>•</Text>
                <Text style={styles.bulletText}>{item}</Text>
              </View>
            ))}
          </View>
        ))}

        <Pressable
          onPress={() => Linking.openURL(`mailto:${PRIVACY_POLICY_META.privacyEmail}`)}
          style={({ pressed }) => [styles.contactBtn, pressed && styles.pressed]}
          accessibilityRole="link"
          accessibilityLabel="Email privacy team">
          <Ionicons name="mail-outline" size={16} color="#FFFFFF" />
          <Text style={styles.contactBtnText}>Contact privacy team</Text>
        </Pressable>
      </Card>
    </Animated.View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      paddingVertical: 8,
    },
    backRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      alignSelf: 'flex-start',
      marginBottom: 16,
    },
    backText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.primary.cyan,
      fontWeight: '600',
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 28,
      color: Colors.text.primary,
      fontWeight: '700',
      letterSpacing: -0.4,
      marginBottom: 6,
    },
    meta: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      lineHeight: 18,
      marginBottom: 18,
    },
    card: {
      padding: 22,
      marginBottom: 12,
    },
    section: {
      marginTop: 18,
    },
    sectionTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 16,
      color: Colors.primary.light,
      fontWeight: '600',
      marginBottom: 8,
    },
    body: {
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.secondary,
      lineHeight: 21,
      marginBottom: 10,
    },
    bulletRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 8,
      marginBottom: 6,
      paddingRight: 4,
    },
    bulletDot: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.primary.cyan,
      lineHeight: 21,
    },
    bulletText: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.secondary,
      lineHeight: 21,
    },
    contactBtn: {
      marginTop: 22,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: Colors.primary.main,
      borderRadius: 12,
      paddingVertical: 13,
    },
    contactBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.75,
    },
  });
}
