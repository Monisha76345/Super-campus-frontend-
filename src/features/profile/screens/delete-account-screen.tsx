import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Checkbox } from '@/components/ui';
import { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession } from '@/features/auth';
import { useColors } from '@/theme/app-theme';

import { profileApi } from '@/features/profile/api/profile-api';

const REASONS = [
  { id: 'service_unavailable', label: 'Service not available in my area' },
  { id: 'dont_like_app', label: "I don't like the app" },
  { id: 'bad_experience', label: 'I had a bad experience with the service' },
  { id: 'others', label: 'Others' },
] as const;

type ReasonId = (typeof REASONS)[number]['id'];

export function DeleteAccountScreen() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const router = useRouter();
  const { user, signOut } = useAuthSession();

  const [reason, setReason] = useState<ReasonId | null>(null);
  const [reasonDetail, setReasonDetail] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const canDelete =
    Boolean(reason) &&
    confirmed &&
    (reason !== 'others' || reasonDetail.trim().length > 0) &&
    Boolean(user?.token && user?.tenantId);

  const onDelete = async () => {
    if (!user?.token || !user?.tenantId || !reason) {
      return;
    }
    if (reason === 'others' && !reasonDetail.trim()) {
      Alert.alert('Reason required', 'Please write your reason.');
      return;
    }
    if (!confirmed) {
      Alert.alert('Confirm deletion', 'Please confirm that you want to permanently delete the account.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await profileApi.deleteAccount(
        { token: user.token, tenantId: user.tenantId },
        {
          reason,
          reasonDetail: reason === 'others' ? reasonDetail.trim() : reasonDetail.trim() || undefined,
          confirmed: true,
        },
      );
      await signOut();
      Alert.alert(
        'Account deletion scheduled',
        `Your login is disabled now. Personal profile data will be removed after ${result.gracePeriodDays} days. Campus records like outpass are retained.`,
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }],
      );
    } catch (err) {
      Alert.alert('Could not delete account', err instanceof Error ? err.message : 'Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
        style={({ pressed }) => [styles.backRow, pressed && styles.pressed]}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        accessibilityRole="button"
        accessibilityLabel="Go back">
        <Ionicons name="chevron-back" size={22} color={Colors.text.primary} />
        <Text style={styles.headerTitle}>Delete your account</Text>
      </Pressable>

      <View style={styles.warningBox}>
        <Ionicons name="alert-circle" size={22} color={Colors.status.error} style={styles.warningIcon} />
        <View style={styles.warningTextWrap}>
          <Text style={styles.warningTitle}>Before you delete your account</Text>
          <Text style={styles.warningBody}>
            This deletes your SuperCampus login and personal profile — not your entire campus history. Login is disabled
            immediately. After 30 days, your account and profile data are permanently removed. Records your college may
            still need (hostel outpass, payments, disciplinary or administrative history) are retained for institution
            purposes.
          </Text>
        </View>
      </View>

      <Text style={styles.sectionLabel}>Why do you want to delete the account?</Text>
      <View style={styles.reasonCard}>
        {REASONS.map((item, index) => {
          const selected = reason === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setReason(item.id)}
              style={[styles.reasonRow, index < REASONS.length - 1 && styles.reasonRowBorder]}
              accessibilityRole="radio"
              accessibilityState={{ selected }}>
              <View style={[styles.radioOuter, selected && styles.radioOuterSelected]}>
                {selected ? <View style={styles.radioInner} /> : null}
              </View>
              <Text style={styles.reasonLabel}>{item.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {reason === 'others' ? (
        <TextInput
          style={styles.reasonInput}
          placeholder="Please write your reason here"
          placeholderTextColor={Colors.text.tertiary}
          value={reasonDetail}
          onChangeText={setReasonDetail}
          multiline
          textAlignVertical="top"
        />
      ) : null}

      <View style={styles.confirmRow}>
        <Checkbox
          label="Do you want to permanently delete the account?"
          checked={confirmed}
          onToggle={setConfirmed}
        />
      </View>

      <View style={styles.infoBox}>
        <Text style={styles.infoText}>
          After 30 days, your personal account and profile data will be deleted from our database. Institutional records
          such as outpass are kept. For more details, contact support@supercampus.live
        </Text>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
          style={({ pressed }) => [styles.cancelBtn, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel="Cancel">
          <Text style={styles.cancelText}>Cancel</Text>
        </Pressable>
        <Pressable
          onPress={onDelete}
          disabled={!canDelete || submitting}
          style={({ pressed }) => [
            styles.deleteBtn,
            canDelete ? styles.deleteBtnReady : styles.deleteBtnDisabled,
            pressed && canDelete && !submitting && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Delete account">
          {submitting ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.deleteText}>Delete</Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    container: {
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
      paddingBottom: 24,
    },
    backRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginBottom: 18,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: Colors.text.primary,
      fontWeight: '700',
    },
    warningBox: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 10,
      backgroundColor: Colors.status.errorBackground,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: 'rgba(239, 68, 68, 0.35)',
      padding: 14,
      marginBottom: 20,
    },
    warningIcon: {
      marginTop: 2,
    },
    warningTextWrap: {
      flex: 1,
    },
    warningTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.status.error,
      marginBottom: 4,
      fontWeight: '600',
    },
    warningBody: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      lineHeight: 19,
    },
    sectionLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.primary,
      marginBottom: 10,
      fontWeight: '600',
    },
    reasonCard: {
      backgroundColor: Colors.background.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 14,
      overflow: 'hidden',
    },
    reasonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 14,
      paddingHorizontal: 14,
    },
    reasonRowBorder: {
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle,
    },
    radioOuter: {
      width: 20,
      height: 20,
      borderRadius: 10,
      borderWidth: 2,
      borderColor: Colors.border.focus,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOuterSelected: {
      borderColor: Colors.status.error,
    },
    radioInner: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: Colors.status.error,
    },
    reasonLabel: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 14,
      color: Colors.text.primary,
    },
    reasonInput: {
      minHeight: 88,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.input,
      color: Colors.text.primary,
      fontFamily: Typography.regular,
      fontSize: 14,
      paddingHorizontal: 14,
      paddingVertical: 12,
      marginBottom: 14,
    },
    confirmRow: {
      marginBottom: 14,
    },
    infoBox: {
      backgroundColor: Colors.background.elevated,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      padding: 12,
      marginBottom: 22,
    },
    infoText: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary,
      lineHeight: 18,
    },
    actions: {
      flexDirection: 'row',
      gap: 12,
    },
    cancelBtn: {
      flex: 1,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      backgroundColor: Colors.status.error,
    },
    cancelText: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    deleteBtn: {
      flex: 1,
      borderRadius: 12,
      paddingVertical: 14,
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 48,
    },
    deleteBtnReady: {
      backgroundColor: '#64748B',
    },
    deleteBtnDisabled: {
      backgroundColor: Colors.text.tertiary,
      opacity: 0.45,
    },
    deleteText: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.8,
    },
  });
}
