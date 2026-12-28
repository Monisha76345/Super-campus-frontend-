import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Checkbox, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession, useSessionAuth } from '@/features/auth';
import { AppStickyHeader } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useColors } from '@/theme/app-theme';
import { useDeleteAccount } from '@/features/profile/hooks/use-delete-account';
import { deleteAccountFormSchema } from '@/features/profile/schemas/profile.schema';
import type { AccountDeletionReason } from '@/features/profile/types/profile.types';

const REASONS: readonly { id: AccountDeletionReason; label: string }[] = [
  { id: 'service_unavailable', label: 'Service not available in my area' },
  { id: 'dont_like_app', label: 'I don’t like the app' },
  { id: 'bad_experience', label: 'I had a bad experience with the service' },
  { id: 'others', label: 'Others' },
];

export function DeleteAccountScreen() {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { signOut } = useAuthSession();
  const session = useSessionAuth();
  const { showAlert } = useAppAlert();
  const deleteAccount = useDeleteAccount();

  const [reason, setReason] = useState<AccountDeletionReason | null>(null);
  const [reasonDetail, setReasonDetail] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const submitting = deleteAccount.isPending;

  const canDelete =
    Boolean(reason) && confirmed && (reason !== 'others' || reasonDetail.trim().length > 0) && Boolean(session);

  const onDelete = async () => {
    if (!session || !reason) {
      return;
    }
    const parsed = deleteAccountFormSchema.safeParse({ reason, reasonDetail, confirmed });
    if (!parsed.success) {
      showAlert('Check your answers', firstIssueMessage(parsed.error), 'warning');
      return;
    }

    try {
      const result = await deleteAccount.mutate(parsed.data);
      await signOut();
      showAlert(
        'Account deletion scheduled',
        `Your login is disabled now. Personal profile data will be removed after ${result.gracePeriodDays} days. Campus records like outpass are retained.`,
        'success',
        [{ text: 'OK', onPress: () => router.replace('/(auth)/login') }],
      );
    } catch (err) {
      showAlert('Could not delete account', errorMessage(err, 'Please try again.'), 'error');
    }
  };

  return (
    <View style={styles.root}>
      <AppStickyHeader
        showBackButton
        includeTopInset={false}
        onBackPress={() => (router.canGoBack() ? router.back() : router.replace('/profile'))}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scrollContent, { paddingBottom: Math.max(insets.bottom, 24) + 16 }]}>
        <View style={styles.container}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Delete your account
          </Text>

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
      </ScrollView>
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    root: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      paddingHorizontal: 20,
      paddingTop: 14,
    },
    container: {
      width: '100%',
      maxWidth: 480,
      alignSelf: 'center',
      paddingBottom: 24,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 22,
      color: Colors.text.primary,
      fontWeight: '700',
      marginBottom: 16,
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
