import { Ionicons } from '@expo/vector-icons';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { ReportContentModal } from './report-content-modal';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { moderationApi, type ReportTargetType } from '@/features/admin';
import { errorMessage } from '@/lib/api/error-message';
import { useColors } from '@/theme/app-theme';

type ModerationMenuModalProps = {
  visible: boolean;
  targetType: ReportTargetType;
  targetId: string;
  parentTargetId?: string;
  targetTitle?: string | null;
  targetAuthorId?: string | null;
  targetAuthorName?: string | null;
  targetLabel?: string;
  onClose: () => void;
  onReported?: (outcome: { blockedUser: boolean }) => void;
  onUserBlocked?: (blockedAuthorId: string) => void;
};

type MenuMode = 'menu' | 'confirm-block' | 'report';

export function ModerationMenuModal({
  visible,
  targetType,
  targetId,
  parentTargetId,
  targetTitle,
  targetAuthorId,
  targetAuthorName,
  targetLabel = 'Content',
  onClose,
  onReported,
  onUserBlocked,
}: ModerationMenuModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const [mode, setMode] = useState<MenuMode>('menu');
  const [reportModalVisible, setReportModalVisible] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  const canBlockAuthor = Boolean(targetAuthorId && targetAuthorId !== 'system');
  const authorDisplay = targetAuthorName?.trim() || 'this user';

  useEffect(() => {
    setMode('menu');
    setReportModalVisible(false);
    setIsBlocking(false);
    setBlockError(null);
  }, [visible, targetId]);

  useEffect(() => {
    if (mode !== 'report') {
      setReportModalVisible(false);
      return;
    }
    if (Platform.OS !== 'ios') {
      setReportModalVisible(true);
      return;
    }
    const timer = setTimeout(() => setReportModalVisible(true), 350);
    return () => clearTimeout(timer);
  }, [mode]);

  const handleClose = () => {
    if (isBlocking) return;
    setMode('menu');
    setBlockError(null);
    onClose();
  };

  const handleConfirmBlock = async () => {
    if (!targetAuthorId || isBlocking) return;
    setIsBlocking(true);
    setBlockError(null);
    try {
      await moderationApi.blockUser(targetAuthorId, `Blocked from ${targetLabel.toLowerCase()}`);
      setMode('menu');
      onClose();
      onUserBlocked?.(targetAuthorId);
    } catch (err) {
      setBlockError(errorMessage(err, 'Could not block this user. Please try again.'));
    } finally {
      setIsBlocking(false);
    }
  };

  if (!visible) return null;

  if (mode === 'report') {
    return (
      <ReportContentModal
        visible={reportModalVisible}
        targetType={targetType}
        targetId={targetId}
        parentTargetId={parentTargetId}
        targetTitle={targetTitle}
        targetAuthorId={canBlockAuthor ? targetAuthorId : undefined}
        targetAuthorName={targetAuthorName}
        onClose={handleClose}
        onSubmitted={(outcome) => {
          setMode('menu');
          onClose();
          onReported?.(outcome);
        }}
      />
    );
  }

  return (
    <Modal visible transparent animationType="fade" statusBarTranslucent onRequestClose={handleClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss options" style={StyleSheet.absoluteFill} onPress={handleClose} />

        <View style={styles.card}>
          {mode === 'menu' ? (
            <>
              <View style={styles.headerRow}>
                <View style={styles.headerTextWrap}>
                  <Text style={styles.title} accessibilityRole="header">
                    {targetLabel} Options
                  </Text>
                  {targetTitle ? (
                    <Text style={styles.subtitle} numberOfLines={1}>
                      {targetTitle}
                    </Text>
                  ) : null}
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={handleClose} hitSlop={10} style={styles.closeBtn}>
                  <Ionicons name="close" size={20} color={Colors.text.secondary} />
                </Pressable>
              </View>

              <View style={styles.actionsList}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Report ${targetLabel.toLowerCase()}`}
                  onPress={() => setMode('report')}
                  style={({ pressed }) => [styles.actionRow, pressed && styles.pressed]}>
                  <View style={styles.iconCircle}>
                    <Ionicons name="flag-outline" size={18} color={Colors.primary.accent} />
                  </View>
                  <View style={styles.actionTextCol}>
                    <Text style={styles.actionTitle}>Report {targetLabel.toLowerCase()}</Text>
                    <Text style={styles.actionDesc}>Send this to campus moderators for review</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />
                </Pressable>

                {canBlockAuthor ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Block ${authorDisplay}`}
                    onPress={() => {
                      setBlockError(null);
                      setMode('confirm-block');
                    }}
                    style={({ pressed }) => [styles.actionRow, styles.dangerActionRow, pressed && styles.pressed]}>
                    <View style={[styles.iconCircle, styles.dangerIconCircle]}>
                      <Ionicons name="ban-outline" size={18} color={Colors.status.error} />
                    </View>
                    <View style={styles.actionTextCol}>
                      <Text style={[styles.actionTitle, styles.dangerText]}>Block {authorDisplay}</Text>
                      <Text style={styles.actionDesc}>Hide all content and messages from this user</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={Colors.text.tertiary} />
                  </Pressable>
                ) : null}
              </View>

              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel"
                onPress={handleClose}
                style={({ pressed }) => [styles.cancelFooterBtn, pressed && styles.pressed]}>
                <Text style={styles.cancelFooterText}>Cancel</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.title} accessibilityRole="header">
                Block {authorDisplay}?
              </Text>
              <Text style={styles.confirmBody}>
                Posts, stories, projects, events, and direct messages from {authorDisplay} will be hidden immediately.
                You can unblock them anytime from Profile → Blocked users.
              </Text>

              {blockError ? <Text style={styles.errorText}>{blockError}</Text> : null}

              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back"
                  disabled={isBlocking}
                  onPress={() => {
                    setBlockError(null);
                    setMode('menu');
                  }}
                  style={({ pressed }) => [styles.confirmBtn, pressed && styles.pressed]}>
                  <Text style={styles.cancelFooterText}>Back</Text>
                </Pressable>

                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Confirm block ${authorDisplay}`}
                  disabled={isBlocking}
                  onPress={handleConfirmBlock}
                  style={({ pressed }) => [styles.confirmBtn, styles.confirmDangerBtn, pressed && styles.pressed]}>
                  {isBlocking ? (
                    <ActivityIndicator size="small" color={Colors.text.onBrand} />
                  ) : (
                    <Text style={styles.confirmDangerText}>Block</Text>
                  )}
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: glass.modalBackdrop,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 20,
    },
    card: {
      width: '100%',
      maxWidth: 370,
      borderRadius: 22,
      padding: 18,
      backgroundColor: glass.dialogFill,
      borderWidth: 1,
      borderColor: glass.modalBorder,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 14,
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.textSecondary,
      marginTop: 2,
    },
    closeBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.chipFill,
    },
    actionsList: {
      gap: 10,
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      padding: 12,
      borderRadius: 16,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    dangerActionRow: {
      backgroundColor: glass.dangerFill,
      borderColor: glass.dangerFill,
    },
    iconCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.dialogFill,
    },
    dangerIconCircle: {
      backgroundColor: glass.modalBackdrop,
    },
    actionTextCol: {
      flex: 1,
    },
    actionTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 14.5,
      color: glass.textPrimary,
    },
    dangerText: {
      color: glass.danger,
    },
    actionDesc: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 2,
    },
    cancelFooterBtn: {
      marginTop: 14,
      paddingVertical: 11,
      borderRadius: 14,
      alignItems: 'center',
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    cancelFooterText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.textPrimary,
    },
    confirmBody: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      lineHeight: 19,
      color: glass.textSecondary,
      marginTop: 8,
    },
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: glass.danger,
      marginTop: 10,
    },
    confirmActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 18,
    },
    confirmBtn: {
      minWidth: 88,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 14,
      alignItems: 'center',
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    confirmDangerBtn: {
      backgroundColor: Colors.status.error,
      borderColor: Colors.status.error,
    },
    confirmDangerText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.onBrand,
    },
    pressed: {
      opacity: 0.78,
    },
  });
}
