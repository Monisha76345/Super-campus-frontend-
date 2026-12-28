import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import { INBOX_GRADIENT_LOCATIONS } from '@/features/chat/constants/inbox-glass.constants';
import type { ParticipantSummary } from '@/features/chat/types/chat.types';
import { glassBlurIntensity } from '@/features/chat/utils/glass-blur';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { useAppTheme } from '@/theme/app-theme';

type ChatContactInfoModalProps = {
  visible: boolean;
  member: ParticipantSummary | null;
  onClose: () => void;
};

export function ChatContactInfoModal({ visible, member, onClose }: ChatContactInfoModalProps) {
  const { scheme, colors } = useAppTheme();
  const glass = colors.chatGlass;
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();
  const imageSource = useAuthedImageSource();
  const photoUri = profilePhotoUri(member?.photoKey ?? null);

  return (
    <Modal visible={visible} animationType="slide" transparent={false} statusBarTranslucent onRequestClose={onClose}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <LinearGradient
          colors={glass.gradient}
          locations={INBOX_GRADIENT_LOCATIONS}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close contact info"
            onPress={onClose}
            hitSlop={12}
            style={styles.circleBtn}>
            <Ionicons name="arrow-back" size={22} color={glass.textPrimary} />
          </Pressable>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Contact info
          </Text>
          <View style={styles.circleBtnPlaceholder} />
        </View>

        {member ? (
          <View style={styles.card}>
            <BlurView intensity={glassBlurIntensity()} tint={scheme} style={StyleSheet.absoluteFill} />
            <View style={styles.cardFill} pointerEvents="none" />

            <View style={styles.avatarWrap}>
              {photoUri ? (
                <Image source={imageSource(photoUri)} style={styles.avatarImg} contentFit="cover" />
              ) : (
                <Text style={styles.avatarText}>{member.initials}</Text>
              )}
            </View>

            <Text style={styles.name}>{member.fullName}</Text>
            <Text style={styles.roleLine}>
              {[member.role, member.department].filter(Boolean).join(' · ') || 'Campus member'}
            </Text>

            <View style={styles.detailList}>
              {member.usn ? (
                <View style={styles.detailRow}>
                  <View style={styles.detailIcon}>
                    <Ionicons name="id-card-outline" size={18} color={glass.accent} />
                  </View>
                  <View style={styles.detailTextCol}>
                    <Text style={styles.detailLabel}>USN</Text>
                    <Text style={styles.detailValue}>{member.usn}</Text>
                  </View>
                </View>
              ) : null}

              {member.department ? (
                <View style={styles.detailRow}>
                  <View style={styles.detailIcon}>
                    <Ionicons name="school-outline" size={18} color={glass.accent} />
                  </View>
                  <View style={styles.detailTextCol}>
                    <Text style={styles.detailLabel}>Department</Text>
                    <Text style={styles.detailValue}>{member.department}</Text>
                  </View>
                </View>
              ) : null}

              <View style={styles.detailRow}>
                <View style={styles.detailIcon}>
                  <Ionicons name="person-outline" size={18} color={glass.accent} />
                </View>
                <View style={styles.detailTextCol}>
                  <Text style={styles.detailLabel}>Role</Text>
                  <Text style={styles.detailValue}>{member.role || 'Member'}</Text>
                </View>
              </View>
            </View>
          </View>
        ) : null}
      </View>
    </Modal>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.chatGlass;
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: glass.canvas,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    circleBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.circle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    circleBtnPlaceholder: {
      width: 40,
      height: 40,
    },
    headerTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    card: {
      marginHorizontal: 16,
      marginTop: 12,
      borderRadius: 24,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.borderBlueSoft,
      paddingHorizontal: 20,
      paddingTop: 28,
      paddingBottom: 22,
      alignItems: 'center',
    },
    cardFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fillStrong,
    },
    avatarWrap: {
      width: 88,
      height: 88,
      borderRadius: 44,
      backgroundColor: glass.avatar,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 2,
      borderColor: glass.borderBlue,
      marginBottom: 14,
    },
    avatarImg: {
      width: '100%',
      height: '100%',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 28,
      color: colors.text.onBrand,
    },
    name: {
      fontFamily: Typography.bold,
      fontSize: 22,
      color: glass.textPrimary,
      textAlign: 'center',
    },
    roleLine: {
      fontFamily: Typography.regular,
      fontSize: 14,
      color: glass.textSecondary,
      marginTop: 4,
      marginBottom: 20,
      textAlign: 'center',
    },
    detailList: {
      width: '100%',
      gap: 10,
    },
    detailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.fillChip,
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
    },
    detailIcon: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.iconTint,
      marginRight: 12,
    },
    detailTextCol: {
      flex: 1,
    },
    detailLabel: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.textMuted,
      marginBottom: 2,
    },
    detailValue: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: glass.textPrimary,
    },
  });
}
