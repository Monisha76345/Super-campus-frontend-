import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppAlert } from '@/components/ui/alert-modal-provider';
import { type ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { moderationApi, type ReportTargetType } from '@/features/admin/api/moderation-api';
import { errorMessage } from '@/lib/api/error-message';
import { useColors } from '@/theme/app-theme';

const REPORT_REASONS = [
  'Spam or misleading',
  'Inappropriate or offensive content',
  'Harassment or hate speech',
  'Fake information or scam',
  'Other',
] as const;

type ReportContentModalProps = {
  visible: boolean;
  targetType: ReportTargetType;
  targetId: string;
  targetTitle?: string | null;
  targetAuthorName?: string | null;
  onClose: () => void;
};

export function ReportContentModal({
  visible,
  targetType,
  targetId,
  targetTitle,
  targetAuthorName,
  onClose,
}: ReportContentModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();

  const [selectedReason, setSelectedReason] = useState<string>(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const label =
    targetType === 'DISCOVER_POST' ? 'Post' : targetType === 'PROJECT' ? 'Project' : 'Event';

  const handleClose = () => {
    if (submitting) return;
    setSelectedReason(REPORT_REASONS[0]);
    setDetails('');
    onClose();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      await moderationApi.createReport({
        targetType,
        targetId,
        reason: selectedReason,
        details: details.trim() || undefined,
        targetTitle: targetTitle || undefined,
        targetAuthorName: targetAuthorName || undefined,
      });
      setDetails('');
      setSelectedReason(REPORT_REASONS[0]);
      onClose();
      showAlert(
        'Report Submitted',
        `Thank you. This ${label.toLowerCase()} has been sent to Campus & Super Admins for review.`,
        'success',
      );
    } catch (err) {
      showAlert('Report Failed', errorMessage(err, 'Could not submit your report.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <Pressable style={styles.backdrop} onPress={handleClose}>
        <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons name="flag" size={18} color={Colors.status.error} />
              <Text style={styles.title}>Report {label}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={handleClose} hitSlop={10}>
              <Ionicons name="close" size={22} color={Colors.text.secondary} />
            </Pressable>
          </View>

          {targetTitle ? (
            <Text style={styles.previewText} numberOfLines={2}>
              “{targetTitle}”
            </Text>
          ) : null}

          <ScrollView showsVerticalScrollIndicator={false} style={styles.scroll}>
            <Text style={styles.label}>Why are you reporting this {label.toLowerCase()}?</Text>
            <View style={styles.reasonsList}>
              {REPORT_REASONS.map((reason) => {
                const active = selectedReason === reason;
                return (
                  <Pressable
                    key={reason}
                    accessibilityRole="button"
                    onPress={() => setSelectedReason(reason)}
                    style={[styles.reasonRow, active && styles.reasonRowActive]}>
                    <Ionicons
                      name={active ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={active ? Colors.primary.main : Colors.text.tertiary}
                    />
                    <Text style={[styles.reasonText, active && styles.reasonTextActive]}>
                      {reason}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={styles.label}>Additional details (optional)</Text>
            <TextInput
              value={details}
              onChangeText={setDetails}
              placeholder="Share any context that helps admins review this..."
              placeholderTextColor={Colors.text.tertiary}
              style={styles.input}
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
          </ScrollView>

          <View style={styles.actions}>
            <Pressable
              accessibilityRole="button"
              onPress={handleClose}
              style={[styles.btn, styles.cancelBtn]}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void handleSubmit()}
              disabled={submitting}
              style={[styles.btn, styles.submitBtn, submitting && { opacity: 0.7 }]}>
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitBtnText}>Submit Report</Text>
              )}
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(4, 9, 20, 0.72)',
      justifyContent: 'center',
      padding: 20,
    },
    sheet: {
      backgroundColor: Colors.background.surface,
      borderRadius: 22,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      padding: 18,
      maxHeight: '85%',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 10,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary,
    },
    previewText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      fontStyle: 'italic',
      marginBottom: 12,
    },
    scroll: {
      flexGrow: 0,
    },
    label: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
      marginBottom: 8,
    },
    reasonsList: {
      gap: 8,
      marginBottom: 14,
    },
    reasonRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.input,
    },
    reasonRowActive: {
      borderColor: Colors.primary.main,
    },
    reasonText: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.primary,
    },
    reasonTextActive: {
      fontFamily: Typography.semiBold,
    },
    input: {
      minHeight: 84,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      backgroundColor: Colors.background.input,
      padding: 12,
      color: Colors.text.primary,
      fontFamily: Typography.regular,
      fontSize: 13.5,
      marginBottom: 14,
    },
    actions: {
      flexDirection: 'row',
      gap: 10,
    },
    btn: {
      flex: 1,
      height: 44,
      borderRadius: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelBtn: {
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    cancelBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: Colors.text.secondary,
    },
    submitBtn: {
      backgroundColor: Colors.status.error,
    },
    submitBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: '#FFFFFF',
    },
  });
}
