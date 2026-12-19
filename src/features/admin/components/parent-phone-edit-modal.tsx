import { Ionicons } from '@expo/vector-icons';
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { errorMessage as toErrorMessage } from '@/lib/api/error-message';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useColors } from '@/theme/app-theme';
import { useDirectoryLookup } from '@/features/admin/hooks/use-directory-lookup';
import { useSetParentPhone } from '@/features/admin/hooks/use-set-parent-phone';
import { directoryLookupSchema, parentPhoneSchema } from '@/features/admin/schemas/admin.schema';
import type { DirectoryRecord } from '@/features/admin/types/admin.types';

type ParentPhoneEditModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function ParentPhoneEditModal({ visible, onClose }: ParentPhoneEditModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const lookup = useDirectoryLookup();
  const saveParentPhone = useSetParentPhone();

  const [usn, setUsn] = useState('');
  const [parentPhone, setParentPhone] = useState('');
  const [record, setRecord] = useState<DirectoryRecord | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [wasVisible, setWasVisible] = useState(visible);
  const lookingUp = lookup.isPending;
  const saving = saveParentPhone.isPending;

  // Start fresh each time the modal is closed.
  if (visible !== wasVisible) {
    setWasVisible(visible);
    if (!visible) {
      setUsn('');
      setParentPhone('');
      setRecord(null);
      setErrorMessage(null);
    }
  }

  const handleLookup = async () => {
    const parsed = directoryLookupSchema.safeParse(usn);
    if (!parsed.success) {
      setErrorMessage(firstIssueMessage(parsed.error));
      return;
    }
    setErrorMessage(null);
    setRecord(null);
    try {
      const found = await lookup.mutate(parsed.data);
      if ((found.role || '').toUpperCase() !== 'STUDENT') {
        setErrorMessage('Parent phone can only be set for students.');
        return;
      }
      setRecord(found);
      setParentPhone(found.parentPhone || '');
      setUsn(found.usn);
    } catch (err) {
      setErrorMessage(toErrorMessage(err, 'Could not find that USN in campus directory.'));
    }
  };

  const handleSave = async () => {
    if (!record) return;
    const parsed = parentPhoneSchema.safeParse(parentPhone);
    if (!parsed.success) {
      setErrorMessage(firstIssueMessage(parsed.error));
      return;
    }
    setErrorMessage(null);
    try {
      const updated = await saveParentPhone.mutate(record.usn, parsed.data);
      setRecord(updated);
      setParentPhone(updated.parentPhone || parsed.data);
      showAlert(
        'Parent Phone Updated',
        `${updated.fullName} (${updated.usn}) will use ${updated.parentPhone} for new outpass SMS alerts.`,
        'success',
      );
    } catch (err) {
      setErrorMessage(toErrorMessage(err, 'Could not update parent phone.'));
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={styles.modalRoot}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.shieldIconWrap}>
              <Ionicons name="call" size={20} color="#F59E0B" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Parent Phone</Text>
              <Text style={styles.headerSub}>Update official outpass SMS number</Text>
            </View>
          </View>
          <Pressable onPress={onClose} style={styles.closeBtn} accessibilityLabel="Close">
            <Ionicons name="close" size={20} color={Colors.text.secondary} />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionLabel}>Student USN</Text>
          <View style={styles.lookupRow}>
            <TextInput
              style={styles.usnInput}
              value={usn}
              onChangeText={setUsn}
              placeholder="e.g. 1NT21CS001"
              placeholderTextColor={Colors.text.tertiary || '#64748B'}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="search"
              onSubmitEditing={handleLookup}
            />
            <Pressable
              style={[styles.lookupBtn, lookingUp && { opacity: 0.6 }]}
              onPress={handleLookup}
              disabled={lookingUp}>
              {lookingUp ? (
                <ActivityIndicator size="small" color="#080B11" />
              ) : (
                <Text style={styles.lookupBtnText}>Look up</Text>
              )}
            </Pressable>
          </View>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={16} color="#EF4444" />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {record ? (
            <View style={styles.card}>
              <Text style={styles.cardName}>{record.fullName}</Text>
              <Text style={styles.cardMeta}>
                {record.usn}
                {record.isHostelite ? ' · Hostelite' : ' · Day scholar'}
              </Text>
              <Text style={styles.cardMeta}>{record.collegeEmail}</Text>

              <Text style={[styles.sectionLabel, { marginTop: 18 }]}>Parent mobile number</Text>
              <TextInput
                style={styles.phoneInput}
                value={parentPhone}
                onChangeText={setParentPhone}
                placeholder="10-digit mobile number"
                placeholderTextColor={Colors.text.tertiary || '#64748B'}
                keyboardType="phone-pad"
                maxLength={25}
              />
              <Text style={styles.hint}>
                Saved on campus directory. New outpass requests snapshot this number for gate SMS.
                Already-created passes keep their previous number.
              </Text>

              <Pressable
                style={[styles.saveBtn, saving && { opacity: 0.6 }]}
                onPress={handleSave}
                disabled={saving}
                accessibilityLabel="Save parent phone">
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                    <Text style={styles.saveBtnText}>Save parent phone</Text>
                  </>
                )}
              </Pressable>
            </View>
          ) : (
            <View style={styles.emptyHint}>
              <Ionicons name="search" size={28} color={Colors.text.secondary} />
              <Text style={styles.emptyHintText}>
                Look up a student by USN to view or change their official parent phone for outpass SMS.
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    modalRoot: {
      flex: 1,
      backgroundColor: Colors.background.canvas || '#080B11',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingTop: 18,
      paddingBottom: 14,
      borderBottomWidth: 1,
      borderBottomColor: Colors.border.subtle || '#1E293B',
    },
    headerLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    shieldIconWrap: {
      width: 38,
      height: 38,
      borderRadius: 10,
      backgroundColor: 'rgba(245, 158, 11, 0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary || '#F8FAFC',
    },
    headerSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary || '#94A3B8',
      marginTop: 1,
    },
    closeBtn: {
      padding: 6,
      borderRadius: 20,
      backgroundColor: Colors.background.surface || '#1E293B',
    },
    content: {
      padding: 20,
      paddingBottom: 40,
    },
    sectionLabel: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary || '#94A3B8',
      marginBottom: 8,
      textTransform: 'uppercase',
      letterSpacing: 0.4,
    },
    lookupRow: {
      flexDirection: 'row',
      gap: 10,
      marginBottom: 14,
    },
    usnInput: {
      flex: 1,
      backgroundColor: Colors.background.input || '#111827',
      borderWidth: 1,
      borderColor: Colors.border.subtle || '#1E293B',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontFamily: Typography.medium,
      fontSize: 15,
      color: Colors.text.primary || '#F8FAFC',
    },
    lookupBtn: {
      backgroundColor: '#38BDF8',
      borderRadius: 12,
      paddingHorizontal: 16,
      alignItems: 'center',
      justifyContent: 'center',
      minWidth: 88,
    },
    lookupBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: '#080B11',
    },
    errorBox: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: 'rgba(239, 68, 68, 0.1)',
      borderRadius: 10,
      padding: 12,
      marginBottom: 14,
    },
    errorText: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 13,
      color: '#EF4444',
    },
    card: {
      backgroundColor: Colors.background.surface || '#0F172A',
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border.subtle || '#1E293B',
      padding: 16,
    },
    cardName: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary || '#F8FAFC',
    },
    cardMeta: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary || '#94A3B8',
      marginTop: 3,
    },
    phoneInput: {
      backgroundColor: Colors.background.input || '#111827',
      borderWidth: 1,
      borderColor: Colors.border.subtle || '#1E293B',
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 12,
      fontFamily: Typography.medium,
      fontSize: 16,
      color: Colors.text.primary || '#F8FAFC',
      marginBottom: 8,
    },
    hint: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.secondary || '#94A3B8',
      lineHeight: 17,
      marginBottom: 16,
    },
    saveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      backgroundColor: '#F59E0B',
      borderRadius: 12,
      paddingVertical: 14,
    },
    saveBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: '#FFFFFF',
    },
    emptyHint: {
      alignItems: 'center',
      paddingVertical: 40,
      paddingHorizontal: 24,
      gap: 12,
    },
    emptyHintText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary || '#94A3B8',
      textAlign: 'center',
      lineHeight: 19,
    },
  });
}
