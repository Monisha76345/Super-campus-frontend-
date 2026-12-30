import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useAppAlert } from '@/components/ui/alert-modal-provider';
import { Checkbox } from '@/components/ui/checkbox';
import { type ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import {
  moderationApi,
  type ReportReasonCode,
  type ReportTargetType,
} from '@/features/admin';
import { errorMessage } from '@/lib/api/error-message';
import { useColors } from '@/theme/app-theme';

const REPORT_REASONS: readonly { code: ReportReasonCode; label: string }[] = [
  { code: 'SPAM', label: 'Spam or misleading' },
  { code: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate or offensive content' },
  { code: 'HARASSMENT', label: 'Harassment or bullying' },
  { code: 'HATE_SPEECH', label: 'Hate speech or discrimination' },
  { code: 'SCAM', label: 'Fake information or scam' },
  { code: 'PRIVACY_VIOLATION', label: 'Privacy violation' },
  { code: 'OTHER', label: 'Other' },
];

function formatTargetLabel(targetType: ReportTargetType): string {
  switch (targetType) {
    case 'POST':
    case 'DISCOVER_POST':
      return 'Post';
    case 'COMMENT':
      return 'Comment';
    case 'STORY':
      return 'Story';
    case 'CHAT_MESSAGE':
      return 'Message';
    case 'CLUB':
      return 'Club';
    case 'EVENT':
      return 'Event';
    case 'OPPORTUNITY':
      return 'Opportunity';
    case 'MARKETPLACE_ITEM':
      return 'Listing';
    case 'PROJECT':
      return 'Project';
    case 'USER':
      return 'User';
    default:
      return 'Content';
  }
}

type ReportContentModalProps = {
  visible: boolean;
  targetType: ReportTargetType;
  targetId: string;
  parentTargetId?: string;
  targetTitle?: string | null;
  targetAuthorId?: string | null;
  targetAuthorName?: string | null;
  onClose: () => void;
  onSubmitted?: (outcome: { blockedUser: boolean }) => void;
};

export function ReportContentModal({
  visible,
  targetType,
  targetId,
  parentTargetId,
  targetTitle,
  targetAuthorId,
  targetAuthorName,
  onClose,
  onSubmitted,
}: ReportContentModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();

  const [selectedReason, setSelectedReason] = useState<ReportReasonCode>(REPORT_REASONS[0].code);
  const [details, setDetails] = useState('');
  const [blockAuthor, setBlockAuthor] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const label = formatTargetLabel(targetType);
  const canBlockAuthor = Boolean(targetAuthorId && targetAuthorId !== 'system');

  const resetForm = () => {
    setSelectedReason(REPORT_REASONS[0].code);
    setDetails('');
    setBlockAuthor(false);
  };

  const handleClose = () => {
    if (submitting) return;
    resetForm();
    onClose();
  };

  const handleSubmit = async () => {
    if (submitting) return;
    try {
      setSubmitting(true);
      const shouldBlock = canBlockAuthor && blockAuthor;
      await moderationApi.createReport({
        targetType,
        targetId,
        parentTargetId,
        reason: selectedReason,
        details: details.trim() || undefined,
        blockUser: shouldBlock,
      });
      resetForm();
      onClose();
      onSubmitted?.({ blockedUser: shouldBlock });
      const msg = shouldBlock
        ? `Thank you. This ${label.toLowerCase()} has been reported to moderators, and ${targetAuthorName || 'the user'} has been blocked.`
        : `Thank you. This ${label.toLowerCase()} has been sent to Campus & Super Admins for review.`;
      setTimeout(() => showAlert('Report Submitted', msg, 'success'), Platform.OS === 'ios' ? 350 : 0);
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

          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" style={styles.scroll}>
            <Text style={styles.label}>Why are you reporting this {label.toLowerCase()}?</Text>
            <View style={styles.reasonsList}>
              {REPORT_REASONS.map((reason) => {
                const active = selectedReason === reason.code;
                return (
                  <Pressable
                    key={reason.code}
                    accessibilityRole="button"
                    onPress={() => setSelectedReason(reason.code)}
                    style={[styles.reasonRow, active && styles.reasonRowActive]}>
                    <Ionicons
                      name={active ? 'radio-button-on' : 'radio-button-off'}
                      size={18}
                      color={active ? Colors.primary.main : Colors.text.tertiary}
                    />
                    <Text style={[styles.reasonText, active && styles.reasonTextActive]}>
                      {reason.label}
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

            {canBlockAuthor ? (
              <View style={styles.blockBox}>
                <Checkbox
                  label={`Also block ${targetAuthorName || 'this user'} & hide their content`}
                  checked={blockAuthor}
                  onToggle={setBlockAuthor}
                />
              </View>
            ) : null}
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
      fontSize: 18,
      color: Colors.text.primary,
    },
    previewText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      fontStyle: 'italic',
      marginBottom: 10,
    },
    scroll: {
      flexGrow: 0,
    },
    label: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
      marginBottom: 8,
      marginTop: 4,
    },
    reasonsList: {
      gap: 8,
      marginBottom: 12,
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
      backgroundColor: 'rgba(37, 99, 235, 0.12)',
    },
    reasonText: {
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.secondary,
      flex: 1,
    },
    reasonTextActive: {
      color: Colors.text.primary,
      fontFamily: Typography.semiBold,
    },
    input: {
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      borderRadius: 12,
      padding: 12,
      minHeight: 82,
      color: Colors.text.primary,
      fontFamily: Typography.regular,
      fontSize: 13.5,
      marginBottom: 12,
    },
    blockBox: {
      marginBottom: 14,
      paddingHorizontal: 4,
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
