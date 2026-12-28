import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import {
  type ContentReport,
  moderationApi,
  type ReportStatus,
} from '@/features/admin/api/moderation-api';
import { errorMessage } from '@/lib/api/error-message';
import { useColors } from '@/theme/app-theme';

type FilterTab = 'PENDING' | 'ACTION_TAKEN' | 'DISMISSED' | 'ALL';

const FILTER_TABS: { key: FilterTab; label: string }[] = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACTION_TAKEN', label: 'Action Taken' },
  { key: 'DISMISSED', label: 'Dismissed' },
  { key: 'ALL', label: 'All' },
];

const REASON_LABELS: Record<ContentReport['reason'], string> = {
  SPAM: 'Spam or misleading',
  HARASSMENT: 'Harassment or bullying',
  HATE_SPEECH: 'Hate speech',
  INAPPROPRIATE_CONTENT: 'Inappropriate content',
  MISINFORMATION: 'Misinformation',
  SCAM: 'Fake info or scam',
  PRIVACY_VIOLATION: 'Privacy violation',
  OTHER: 'Other',
};

const TARGET_LABELS: Record<ContentReport['targetType'], string> = {
  POST: 'Discover Post',
  COMMENT: 'Comment',
  STORY: 'Story',
  CHAT_MESSAGE: 'Chat Message',
  CLUB: 'Club',
  EVENT: 'Event',
  OPPORTUNITY: 'Opportunity',
  MARKETPLACE_ITEM: 'Marketplace',
  PROJECT: 'Project',
  USER: 'User Account',
};

type ReportedContentModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function ReportedContentModal({ visible, onClose }: ReportedContentModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const insets = useSafeAreaInsets();
  const { showAlert } = useAppAlert();

  const [filter, setFilter] = useState<FilterTab>('PENDING');
  const [reports, setReports] = useState<ContentReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReports = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) setRefreshing(true);
        else setLoading(true);
        const statusParam: ReportStatus | undefined = filter === 'ALL' ? undefined : filter;
        const list = await moderationApi.listReports(statusParam);
        setReports(list);
      } catch (err) {
        showAlert('Moderation', errorMessage(err, 'Could not load reported items.'), 'error');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, showAlert],
  );

  useEffect(() => {
    if (visible) {
      void loadReports(false);
    }
  }, [visible, loadReports]);

  const handleRemoveContent = (report: ContentReport) => {
    showAlert(
      'Remove Reported Content',
      'This will remove the reported content from the campus feed immediately. Continue?',
      'warning',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              setBusyId(report.id);
              await moderationApi.removeContent(report.id);
              await loadReports(true);
              showAlert('Removed', 'Reported content has been removed.', 'success');
            } catch (err) {
              showAlert('Error', errorMessage(err, 'Could not remove content.'), 'error');
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  const handleSuspendUser = (report: ContentReport) => {
    const label = report.targetAuthorName || 'this user';
    showAlert(
      'Suspend User Account',
      `This will immediately disable ${label}'s account and revoke active sessions. Continue?`,
      'warning',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Suspend',
          style: 'destructive',
          onPress: async () => {
            try {
              setBusyId(report.id);
              await moderationApi.suspendAuthor(report.id);
              await loadReports(true);
              showAlert('Suspended', `${label}'s account has been suspended.`, 'success');
            } catch (err) {
              showAlert('Error', errorMessage(err, 'Could not suspend user.'), 'error');
            } finally {
              setBusyId(null);
            }
          },
        },
      ],
    );
  };

  const handleDismiss = async (report: ContentReport) => {
    try {
      setBusyId(report.id);
      await moderationApi.dismissReport(report.id);
      await loadReports(true);
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Could not dismiss report.'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={[styles.screen, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 8 }]}>
        <View style={styles.header}>
          <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={20} color={Colors.text.primary} />
          </Pressable>
          <View style={styles.headerTextWrap}>
            <Text style={styles.title}>Reported Content</Text>
            <Text style={styles.subtitle}>Campus & Super Admin Moderation</Text>
          </View>
        </View>

        <View style={styles.filterRow}>
          {FILTER_TABS.map((tab) => {
            const active = filter === tab.key;
            return (
              <Pressable
                key={tab.key}
                accessibilityRole="button"
                onPress={() => setFilter(tab.key)}
                style={[styles.filterChip, active && styles.filterChipActive]}>
                <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary.main} />
          </View>
        ) : (
          <FlatList
            data={reports}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void loadReports(true)}
                tintColor={Colors.primary.main}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Ionicons name="shield-checkmark-outline" size={40} color={Colors.text.tertiary} />
                <Text style={styles.emptyText}>No {filter.toLowerCase().replace('_', ' ')} reports found.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const isOpen = item.status === 'PENDING' || item.status === 'REVIEWING';
              const isBusy = busyId === item.id;
              const canRemoveContent = item.targetType !== 'USER';
              const canSuspendAuthor = Boolean(item.targetAuthorId || item.targetType === 'USER');
              return (
                <View style={styles.card}>
                  <View style={styles.cardTop}>
                    <View style={styles.typePill}>
                      <Text style={styles.typePillText}>{TARGET_LABELS[item.targetType] ?? item.targetType}</Text>
                    </View>
                    <View
                      style={[
                        styles.statusPill,
                        item.status === 'ACTION_TAKEN'
                          ? styles.statusRemoved
                          : item.status === 'DISMISSED'
                            ? styles.statusDismissed
                            : styles.statusPending,
                      ]}>
                      <Text style={styles.statusPillText}>{item.status.replace('_', ' ')}</Text>
                    </View>
                  </View>

                  <Text style={styles.targetTitle} numberOfLines={3}>
                    {item.contentSnapshot || `Item ID: ${item.targetId}`}
                  </Text>
                  {item.targetAuthorName ? (
                    <Text style={styles.metaText}>Posted by: {item.targetAuthorName}</Text>
                  ) : null}

                  <View style={styles.reasonBox}>
                    <Text style={styles.reasonLabel}>Reason: {REASON_LABELS[item.reason] ?? item.reason}</Text>
                    {item.details ? <Text style={styles.detailsText}>{item.details}</Text> : null}
                  </View>

                  <Text style={styles.metaText}>
                    Reported by: {item.reporterName || item.reporterId} · {new Date(item.createdAt).toLocaleString()}
                  </Text>

                  {item.status === 'ACTION_TAKEN' && item.actionTaken !== 'NONE' ? (
                    <Text style={styles.actionTakenText}>Action: {item.actionTaken.replace('_', ' ')}</Text>
                  ) : null}

                  {isOpen ? (
                    <View style={styles.actionsRow}>
                      <Pressable
                        accessibilityRole="button"
                        disabled={isBusy}
                        onPress={() => void handleDismiss(item)}
                        style={[styles.actionBtn, styles.dismissBtn]}>
                        <Text style={styles.dismissBtnText}>Dismiss</Text>
                      </Pressable>
                      {canRemoveContent ? (
                        <Pressable
                          accessibilityRole="button"
                          disabled={isBusy}
                          onPress={() => handleRemoveContent(item)}
                          style={[styles.actionBtn, styles.removeBtn]}>
                          {isBusy ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <>
                              <Ionicons name="trash-outline" size={14} color="#FFFFFF" />
                              <Text style={styles.removeBtnText}>Remove</Text>
                            </>
                          )}
                        </Pressable>
                      ) : null}
                      {canSuspendAuthor ? (
                        <Pressable
                          accessibilityRole="button"
                          disabled={isBusy}
                          onPress={() => handleSuspendUser(item)}
                          style={[styles.actionBtn, styles.suspendBtn]}>
                          <Ionicons name="ban-outline" size={14} color="#FFFFFF" />
                          <Text style={styles.removeBtnText}>Suspend</Text>
                        </Pressable>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              );
            }}
          />
        )}
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: Colors.background.canvas,
      paddingHorizontal: 16,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 14,
    },
    backBtn: {
      width: 38,
      height: 38,
      borderRadius: 19,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    headerTextWrap: {
      flex: 1,
    },
    title: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: Colors.text.primary,
    },
    subtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    filterRow: {
      flexDirection: 'row',
      gap: 8,
      marginBottom: 14,
      flexWrap: 'wrap',
    },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: 14,
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    filterChipActive: {
      backgroundColor: Colors.primary.main,
      borderColor: Colors.primary.main,
    },
    filterChipText: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    filterChipTextActive: {
      color: '#FFFFFF',
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 60,
      gap: 10,
    },
    emptyText: {
      fontFamily: Typography.medium,
      fontSize: 14,
      color: Colors.text.secondary,
    },
    listContent: {
      paddingBottom: 24,
      gap: 12,
    },
    card: {
      backgroundColor: Colors.background.surface,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      padding: 14,
      gap: 8,
    },
    cardTop: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    typePill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
      backgroundColor: Colors.background.input,
    },
    typePillText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: Colors.primary.cyan,
    },
    statusPill: {
      paddingHorizontal: 9,
      paddingVertical: 4,
      borderRadius: 8,
    },
    statusPending: {
      backgroundColor: 'rgba(245, 158, 11, 0.16)',
    },
    statusRemoved: {
      backgroundColor: 'rgba(239, 68, 68, 0.16)',
    },
    statusDismissed: {
      backgroundColor: 'rgba(148, 163, 184, 0.16)',
    },
    statusPillText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: Colors.text.primary,
    },
    targetTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: Colors.text.primary,
    },
    reasonBox: {
      backgroundColor: Colors.background.input,
      borderRadius: 10,
      padding: 10,
      gap: 4,
    },
    reasonLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.status.error,
    },
    detailsText: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    metaText: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.tertiary,
    },
    actionTakenText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.status.warning,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 4,
    },
    actionBtn: {
      flex: 1,
      height: 38,
      borderRadius: 10,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 5,
    },
    dismissBtn: {
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    dismissBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.secondary,
    },
    removeBtn: {
      backgroundColor: Colors.status.error,
    },
    suspendBtn: {
      backgroundColor: '#B91C1C',
    },
    removeBtnText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: '#FFFFFF',
    },
  });
}
