import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { type ColorTokens, withAlpha } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FeedGlassDialog } from '@/features/community/components/feed-glass-dialog';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { CommunityPost, MySubmissionsData, PostStatus } from '@/features/community/types/community.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type SubmissionsModalProps = {
  visible: boolean;
  data: MySubmissionsData | null;
  onClose: () => void;
};

type SubmissionFilter = 'ALL' | PostStatus;

const STATUS_TINT_ALPHA = 0.15;
const DIALOG_HEIGHT = '72%';

const STATUS_LABEL: Record<PostStatus, string> = {
  APPROVED: 'Approved',
  PENDING_APPROVAL: 'Pending review',
  REJECTED: 'Rejected',
};

export function SubmissionsModal({ visible, data, onClose }: SubmissionsModalProps) {
  const styles = useThemedStyles(createStyles);
  const colors = useColors();
  const glass = colors.campusGlass;
  const [filter, setFilter] = useState<SubmissionFilter>('ALL');

  const posts = data?.posts ?? [];
  const filteredPosts = filter === 'ALL' ? posts : posts.filter((post) => post.status === filter);

  const filters: { id: SubmissionFilter; label: string }[] = [
    { id: 'ALL', label: `All (${posts.length})` },
    { id: 'PENDING_APPROVAL', label: `Pending (${data?.pendingCount ?? 0})` },
    { id: 'APPROVED', label: `Approved (${data?.approvedCount ?? 0})` },
  ];

  const statusColor: Record<PostStatus, string> = {
    APPROVED: colors.status.success,
    PENDING_APPROVAL: colors.status.warning,
    REJECTED: colors.status.error,
  };

  const renderItem = ({ item }: { item: CommunityPost }) => {
    const tone = statusColor[item.status];
    return (
      <View style={styles.submissionCard}>
        <View style={styles.submissionHeader}>
          <View style={[styles.statusBadge, { backgroundColor: withAlpha(tone, STATUS_TINT_ALPHA) }]}>
            <View style={[styles.statusDot, { backgroundColor: tone }]} />
            <Text style={[styles.statusText, { color: tone }]}>{STATUS_LABEL[item.status]}</Text>
          </View>
          <Text style={styles.submissionDate}>{new Date(item.createdAt).toLocaleDateString()}</Text>
        </View>
        <Text style={styles.submissionContent} numberOfLines={3}>
          {item.content}
        </Text>
        {item.rejectionReason ? (
          <View style={styles.rejectionBox}>
            <Text style={styles.rejectionLabel}>Reason: {item.rejectionReason}</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <FeedGlassDialog
      visible={visible}
      onClose={onClose}
      title="My submissions"
      subtitle="Track posts sent for campus approval"
      icon="hourglass-outline"
      height={DIALOG_HEIGHT}>
      <View style={styles.filterBar}>
        {filters.map((option) => {
          const active = filter === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={option.label}
              onPress={() => setFilter(option.id)}
              style={({ pressed }) => [styles.filterChip, active && styles.filterChipActive, pressed && styles.pressed]}>
              <Text style={[styles.filterText, active && styles.filterTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filteredPosts}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <View style={styles.emptyIconTile}>
              <Ionicons name="document-text-outline" size={24} color={glass.iconTint} />
            </View>
            <Text style={styles.emptyTitle}>No submissions found</Text>
            <Text style={styles.emptySubtitle}>Posts you submit for campus approval will appear here.</Text>
          </View>
        }
      />
    </FeedGlassDialog>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    filterBar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 18,
      paddingVertical: 14,
    },
    filterChip: {
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    filterChipActive: {
      backgroundColor: glass.chipActiveFill,
      borderColor: glass.chipActiveBorder,
    },
    filterText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.textSecondary,
    },
    filterTextActive: {
      fontFamily: Typography.bold,
      color: glass.chipActiveText,
    },
    pressed: {
      opacity: 0.7,
    },
    listContent: {
      flexGrow: 1,
      paddingHorizontal: 18,
      paddingBottom: 18,
      gap: 10,
    },
    submissionCard: {
      backgroundColor: glass.cardFill,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: glass.cardBorder,
      padding: 14,
    },
    submissionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
    },
    statusText: {
      fontFamily: Typography.bold,
      fontSize: 10.5,
    },
    submissionDate: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: glass.textMuted,
    },
    submissionContent: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textBody,
      lineHeight: 19,
    },
    rejectionBox: {
      marginTop: 8,
      padding: 8,
      borderRadius: 8,
      backgroundColor: glass.dangerFill,
    },
    rejectionLabel: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: glass.danger,
    },
    emptyBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 32,
      paddingHorizontal: 12,
    },
    emptyIconTile: {
      width: 52,
      height: 52,
      borderRadius: 16,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      color: glass.textPrimary,
      marginBottom: 4,
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      lineHeight: 18,
      color: glass.textSecondary,
      textAlign: 'center',
    },
  });
}
