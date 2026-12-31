import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ReportContentModal } from '@/components/ui/report-content-modal';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { moderationApi } from '@/features/admin';
import { useAuthedImageSource } from '@/features/auth';
import { StoryReplyBar } from '@/features/community/components/story-reply-bar';
import { StoryVideo } from '@/features/community/components/story-video';
import { StoryViewersSheet } from '@/features/community/components/story-viewers-sheet';
import {
  MAX_STORY_VIDEO_SECONDS,
  MS_PER_SECOND,
  STORY_IMAGE_DURATION_MS,
  STORY_VIEWER,
} from '@/features/community/constants/community.constants';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { CommunityStory, StoryAuthorGroup } from '@/features/community/types/community.types';
import {
  firstUnseenIndex,
  formatStoryAge,
  initialOf,
  storyAvatarUri,
  withoutStory,
  withStoryLiked,
} from '@/features/community/utils/story-utils';
import { errorMessage } from '@/lib/api/error-message';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type StoryViewerModalProps = {
  /** Snapshot taken when the viewer opens, so background refreshes never shift the current story. */
  groups: StoryAuthorGroup[];
  initialGroupIndex: number;
  onClose: () => void;
  onStorySeen: (story: CommunityStory) => void;
  onDeleteStory: (story: CommunityStory) => Promise<boolean>;
  onToggleLike: (story: CommunityStory, liked: boolean) => Promise<boolean>;
  onReply: (story: CommunityStory, message: string) => Promise<boolean>;
  onModerationApplied?: (blockedAuthorId: string | null) => void;
};

type StoryPosition = { groupIndex: number; storyIndex: number };
type ViewerOverlay = 'none' | 'viewers' | 'confirm-delete' | 'options' | 'confirm-block' | 'report';

export function StoryViewerModal({
  groups: initialGroups,
  initialGroupIndex,
  onClose,
  onStorySeen,
  onDeleteStory,
  onToggleLike,
  onReply,
  onModerationApplied,
}: StoryViewerModalProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;
  const insets = useSafeAreaInsets();
  const imageSource = useAuthedImageSource();

  const [groups, setGroups] = useState(initialGroups);
  const [position, setPosition] = useState<StoryPosition>(() => ({
    groupIndex: initialGroupIndex,
    storyIndex: firstUnseenIndex(initialGroups[initialGroupIndex]),
  }));
  const [restartToken, setRestartToken] = useState(0);
  const [isHeld, setIsHeld] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [overlay, setOverlay] = useState<ViewerOverlay>('none');
  const [reportModalVisible, setReportModalVisible] = useState(false);

  useEffect(() => {
    if (overlay !== 'report') {
      setReportModalVisible(false);
      return;
    }
    if (Platform.OS !== 'ios') {
      setReportModalVisible(true);
      return;
    }
    const timer = setTimeout(() => setReportModalVisible(true), 350);
    return () => clearTimeout(timer);
  }, [overlay]);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isBlocking, setIsBlocking] = useState(false);
  const [blockError, setBlockError] = useState<string | null>(null);

  const progress = useSharedValue(0);
  const durationMsRef = useRef(0);
  const reportedSeenIds = useRef(new Set<string>());

  const group = groups[position.groupIndex];
  const story = group?.stories[position.storyIndex];
  const isPaused = isHeld || isTyping || overlay !== 'none';

  const goNext = useCallback(() => {
    if (!group) {
      onClose();
      return;
    }
    if (position.storyIndex < group.stories.length - 1) {
      setPosition({ groupIndex: position.groupIndex, storyIndex: position.storyIndex + 1 });
    } else if (position.groupIndex < groups.length - 1) {
      const nextGroupIndex = position.groupIndex + 1;
      setPosition({ groupIndex: nextGroupIndex, storyIndex: firstUnseenIndex(groups[nextGroupIndex]) });
    } else {
      onClose();
    }
  }, [group, groups, position, onClose]);

  const goPrevious = useCallback(() => {
    if (position.storyIndex > 0) {
      setPosition({ groupIndex: position.groupIndex, storyIndex: position.storyIndex - 1 });
    } else if (position.groupIndex > 0) {
      setPosition({ groupIndex: position.groupIndex - 1, storyIndex: 0 });
    } else {
      setRestartToken((token) => token + 1);
    }
  }, [position]);

  const goNextRef = useRef(goNext);
  useEffect(() => {
    goNextRef.current = goNext;
  }, [goNext]);
  const handleProgressEnd = useCallback(() => goNextRef.current(), []);

  const runProgress = useCallback(
    (durationMs: number) => {
      const remainingMs = Math.max(0, durationMs * (1 - progress.get()));
      progress.set(
        withTiming(1, { duration: remainingMs, easing: Easing.linear }, (finished) => {
          if (finished) runOnJS(handleProgressEnd)();
        }),
      );
    },
    [progress, handleProgressEnd],
  );

  // Declared before the pause effect so a story change resets timing before any resume runs.
  useEffect(() => {
    cancelAnimation(progress);
    progress.set(0);
    durationMsRef.current = 0;
    if (story && !story.isMine && !story.isViewedByMe && !reportedSeenIds.current.has(story.id)) {
      reportedSeenIds.current.add(story.id);
      onStorySeen(story);
    }
  }, [story, restartToken, progress, onStorySeen]);

  useEffect(() => {
    if (isPaused) {
      cancelAnimation(progress);
      return;
    }
    if (durationMsRef.current > 0) runProgress(durationMsRef.current);
  }, [isPaused, progress, runProgress]);

  const handleMediaReady = useCallback(
    (durationMs: number) => {
      durationMsRef.current = durationMs;
      if (!isPaused) runProgress(durationMs);
    },
    [isPaused, runProgress],
  );

  const handleVideoReady = useCallback(
    (durationSeconds: number) => {
      const seconds = durationSeconds > 0 ? Math.min(durationSeconds, MAX_STORY_VIDEO_SECONDS) : 0;
      handleMediaReady(seconds > 0 ? seconds * MS_PER_SECOND : STORY_IMAGE_DURATION_MS);
    },
    [handleMediaReady],
  );

  const handleImageReady = useCallback(() => handleMediaReady(STORY_IMAGE_DURATION_MS), [handleMediaReady]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponderCapture: (_event, gesture) =>
          gesture.dy > STORY_VIEWER.swipeStartDistance && Math.abs(gesture.dy) > Math.abs(gesture.dx),
        onPanResponderRelease: (_event, gesture) => {
          if (gesture.dy > STORY_VIEWER.swipeCloseDistance) onClose();
        },
      }),
    [onClose],
  );

  const activeFillStyle = useAnimatedStyle(() => ({ width: `${progress.get() * 100}%` }));

  const handleConfirmDelete = async () => {
    if (!story || !group) return;
    setIsDeleting(true);
    setDeleteError(null);
    const deleted = await onDeleteStory(story);
    setIsDeleting(false);
    if (!deleted) {
      setDeleteError('Could not delete the story. Please try again.');
      return;
    }

    const remaining = withoutStory(groups, story.id);
    if (!remaining.length) {
      onClose();
      return;
    }
    const sameGroupIndex = remaining.findIndex((candidate) => candidate.authorId === group.authorId);
    setGroups(remaining);
    setOverlay('none');
    if (sameGroupIndex >= 0) {
      const lastIndex = remaining[sameGroupIndex].stories.length - 1;
      setPosition({ groupIndex: sameGroupIndex, storyIndex: Math.min(position.storyIndex, lastIndex) });
    } else {
      setPosition({ groupIndex: Math.min(position.groupIndex, remaining.length - 1), storyIndex: 0 });
    }
  };

  const handleToggleLike = async () => {
    if (!story) return;
    const storyId = story.id;
    const nextLiked = !story.isLikedByMe;
    setGroups((current) => withStoryLiked(current, storyId, nextLiked));
    const saved = await onToggleLike(story, nextLiked);
    if (!saved) setGroups((current) => withStoryLiked(current, storyId, !nextLiked));
  };

  const handleReply = (message: string) => (story ? onReply(story, message) : Promise.resolve(false));

  const closeOverlay = () => {
    setOverlay('none');
    setDeleteError(null);
    setBlockError(null);
  };

  const removeAfterModeration = (blockedAuthorId: string | null) => {
    if (!story || !group) return;
    onModerationApplied?.(blockedAuthorId);
    const remaining = blockedAuthorId
      ? groups.filter((candidate) => candidate.authorId !== blockedAuthorId)
      : withoutStory(groups, story.id);
    setOverlay('none');
    setBlockError(null);
    if (!remaining.length) {
      onClose();
      return;
    }
    const nextGroupIndex = Math.min(position.groupIndex, remaining.length - 1);
    const lastIndex = Math.max(0, remaining[nextGroupIndex].stories.length - 1);
    setGroups(remaining);
    setPosition({
      groupIndex: nextGroupIndex,
      storyIndex: blockedAuthorId ? 0 : Math.min(position.storyIndex, lastIndex),
    });
  };

  const handleConfirmBlock = async () => {
    if (!group || isBlocking) return;
    setIsBlocking(true);
    setBlockError(null);
    try {
      await moderationApi.blockUser(group.authorId, 'Blocked from story viewer');
      removeAfterModeration(group.authorId);
    } catch (err) {
      setBlockError(errorMessage(err, 'Could not block this user. Please try again.'));
    } finally {
      setIsBlocking(false);
    }
  };

  if (!group || !story) return null;

  const avatarUri = storyAvatarUri(group.authorAvatar);
  const mediaKey = `${story.id}-${restartToken}`;

  return (
    <>
      <Modal visible={overlay !== 'report'} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
      <StatusBar style="light" />
      <View style={styles.backdrop} {...panResponder.panHandlers}>
        <View style={styles.media}>
          {story.mediaType === 'VIDEO' ? (
            <StoryVideo key={mediaKey} uri={story.mediaUrl} paused={isPaused} onReady={handleVideoReady} />
          ) : (
            <Image
              key={mediaKey}
              source={{ uri: story.mediaUrl }}
              style={styles.mediaFill}
              contentFit="contain"
              cachePolicy="memory-disk"
              onLoad={handleImageReady}
              onError={handleImageReady}
            />
          )}
        </View>

        <LinearGradient colors={glass.storyScrim} style={StyleSheet.absoluteFill} pointerEvents="none" />

        <View style={styles.tapLayer}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous story"
            style={styles.previousZone}
            onPress={goPrevious}
            onLongPress={() => setIsHeld(true)}
            onPressOut={() => setIsHeld(false)}
            delayLongPress={STORY_VIEWER.longPressMs}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next story"
            style={styles.nextZone}
            onPress={goNext}
            onLongPress={() => setIsHeld(true)}
            onPressOut={() => setIsHeld(false)}
            delayLongPress={STORY_VIEWER.longPressMs}
          />
        </View>

        <View style={[styles.header, { paddingTop: insets.top + 8 }]} pointerEvents="box-none">
          <View style={styles.progressRow}>
            {group.stories.map((item, index) => (
              <View key={item.id} style={styles.progressTrack}>
                {index < position.storyIndex ? <View style={[styles.progressFill, styles.progressFillFull]} /> : null}
                {index === position.storyIndex ? <Animated.View style={[styles.progressFill, activeFillStyle]} /> : null}
              </View>
            ))}
          </View>

          <View style={styles.authorRow}>
            <View style={styles.authorAvatar}>
              {avatarUri ? (
                <Image source={imageSource(avatarUri)} style={styles.mediaFill} contentFit="cover" cachePolicy="memory-disk" />
              ) : (
                <Text style={styles.authorInitial}>{initialOf(group.authorName)}</Text>
              )}
            </View>
            <Text style={styles.authorName} numberOfLines={1}>
              {group.isMine ? 'Your story' : group.authorName}
            </Text>
            <Text style={styles.age}>{formatStoryAge(story.createdAt)}</Text>
            <View style={styles.headerSpacer} />
            {story.isMine ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete story"
                onPress={() => setOverlay('confirm-delete')}
                hitSlop={10}
                style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
                <Ionicons name="trash-outline" size={20} color={glass.onImage} />
              </Pressable>
            ) : (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Story options"
                onPress={() => setOverlay('options')}
                hitSlop={10}
                style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
                <Ionicons name="ellipsis-vertical" size={20} color={glass.onImage} />
              </Pressable>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close stories"
              onPress={onClose}
              hitSlop={10}
              style={({ pressed }) => [styles.headerButton, pressed && styles.pressed]}>
              <Ionicons name="close" size={26} color={glass.onImage} />
            </Pressable>
          </View>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={[styles.footer, { paddingBottom: insets.bottom + 16 }]}
          pointerEvents="box-none">
          {story.caption ? <Text style={styles.caption}>{story.caption}</Text> : null}
          {story.isMine ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="See who viewed and liked your story"
              onPress={() => setOverlay('viewers')}
              hitSlop={10}
              style={({ pressed }) => [styles.viewersButton, pressed && styles.pressed]}>
              <Ionicons name="eye-outline" size={18} color={glass.onImage} />
              <Text style={styles.viewersText}>{story.viewCount ?? 0}</Text>
              <Ionicons name="heart" size={16} color={glass.like} />
              <Text style={styles.viewersText}>{story.likeCount ?? 0}</Text>
            </Pressable>
          ) : (
            <StoryReplyBar
              key={story.id}
              authorName={group.authorName}
              isLiked={story.isLikedByMe}
              onToggleLike={handleToggleLike}
              onSend={handleReply}
              onFocusChange={setIsTyping}
            />
          )}
        </KeyboardAvoidingView>

        {overlay === 'confirm-delete' ? (
          <View style={styles.confirmBackdrop}>
            <View style={styles.confirmCard}>
              <Text style={styles.confirmTitle} accessibilityRole="header">
                Delete this story?
              </Text>
              <Text style={styles.confirmBody}>It will be removed for everyone right away.</Text>
              {deleteError ? <Text style={styles.confirmError}>{deleteError}</Text> : null}
              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  onPress={closeOverlay}
                  disabled={isDeleting}
                  hitSlop={8}
                  style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}>
                  <Text style={styles.confirmCancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Delete story"
                  onPress={handleConfirmDelete}
                  disabled={isDeleting}
                  hitSlop={8}
                  style={({ pressed }) => [styles.confirmButton, styles.confirmDanger, pressed && styles.pressed]}>
                  {isDeleting ? (
                    <ActivityIndicator size="small" color={glass.danger} />
                  ) : (
                    <Text style={styles.confirmDeleteText}>Delete</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {overlay === 'options' ? (
          <View style={styles.confirmBackdrop}>
            <View style={styles.confirmCard}>
              <Text style={styles.confirmTitle} accessibilityRole="header">
                Story by {group.authorName}
              </Text>
              <Text style={styles.confirmBody}>Report inappropriate content or block this author.</Text>
              <View style={styles.optionList}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Report story"
                  onPress={() => setOverlay('report')}
                  style={({ pressed }) => [styles.optionButton, pressed && styles.pressed]}>
                  <Ionicons name="flag-outline" size={18} color={glass.textPrimary} />
                  <Text style={styles.optionText}>Report story</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Block ${group.authorName}`}
                  onPress={() => {
                    setBlockError(null);
                    setOverlay('confirm-block');
                  }}
                  style={({ pressed }) => [styles.optionButton, styles.confirmDanger, pressed && styles.pressed]}>
                  <Ionicons name="ban-outline" size={18} color={glass.danger} />
                  <Text style={styles.optionDangerText}>Block {group.authorName}</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  onPress={closeOverlay}
                  style={({ pressed }) => [styles.optionButton, pressed && styles.pressed]}>
                  <Text style={styles.optionCancelText}>Cancel</Text>
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {overlay === 'confirm-block' ? (
          <View style={styles.confirmBackdrop}>
            <View style={styles.confirmCard}>
              <Text style={styles.confirmTitle} accessibilityRole="header">
                Block {group.authorName}?
              </Text>
              <Text style={styles.confirmBody}>
                Posts, stories, projects, events, and direct messages from {group.authorName} will be hidden
                immediately. You can unblock them anytime in Profile → Blocked users.
              </Text>
              {blockError ? <Text style={styles.confirmError}>{blockError}</Text> : null}
              <View style={styles.confirmActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  onPress={closeOverlay}
                  disabled={isBlocking}
                  hitSlop={8}
                  style={({ pressed }) => [styles.confirmButton, pressed && styles.pressed]}>
                  <Text style={styles.confirmCancelText}>Cancel</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Confirm block ${group.authorName}`}
                  onPress={handleConfirmBlock}
                  disabled={isBlocking}
                  hitSlop={8}
                  style={({ pressed }) => [styles.confirmButton, styles.confirmDanger, pressed && styles.pressed]}>
                  {isBlocking ? (
                    <ActivityIndicator size="small" color={glass.danger} />
                  ) : (
                    <Text style={styles.confirmDeleteText}>Block</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {overlay === 'viewers' ? (
          <StoryViewersSheet
            storyId={story.id}
            viewCount={story.viewCount ?? 0}
            likeCount={story.likeCount ?? 0}
            onClose={closeOverlay}
          />
        ) : null}
      </View>
    </Modal>

    {overlay === 'report' ? (
      <ReportContentModal
        visible={reportModalVisible}
        targetType="STORY"
        targetId={story.id}
        targetTitle={story.caption?.slice(0, 140)}
        targetAuthorId={group.authorId}
        targetAuthorName={group.authorName}
        onClose={closeOverlay}
        onSubmitted={({ blockedUser }) => removeAfterModeration(blockedUser ? group.authorId : null)}
      />
    ) : null}
    </>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  const avatarSize = STORY_VIEWER.headerAvatarSize;
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: glass.storyBackdrop,
    },
    media: {
      ...StyleSheet.absoluteFill,
      justifyContent: 'center',
      alignItems: 'center',
    },
    mediaFill: {
      width: '100%',
      height: '100%',
    },
    tapLayer: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
    },
    previousZone: {
      flex: STORY_VIEWER.previousZoneRatio,
    },
    nextZone: {
      flex: 1 - STORY_VIEWER.previousZoneRatio,
    },
    header: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 10,
    },
    progressRow: {
      flexDirection: 'row',
      gap: 4,
    },
    progressTrack: {
      flex: 1,
      height: STORY_VIEWER.progressHeight,
      borderRadius: STORY_VIEWER.progressHeight,
      backgroundColor: glass.storyTrack,
      overflow: 'hidden',
    },
    progressFill: {
      height: '100%',
      backgroundColor: glass.onImage,
    },
    progressFillFull: {
      width: '100%',
    },
    authorRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 10,
    },
    authorAvatar: {
      width: avatarSize,
      height: avatarSize,
      borderRadius: avatarSize / 2,
      overflow: 'hidden',
      backgroundColor: glass.avatarFill,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: glass.onImageMuted,
    },
    authorInitial: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.avatarText,
    },
    authorName: {
      flexShrink: 1,
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.onImage,
    },
    age: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.onImageMuted,
    },
    headerSpacer: {
      flex: 1,
    },
    headerButton: {
      width: 38,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
    },
    footer: {
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      paddingHorizontal: 18,
      alignItems: 'center',
      gap: 12,
    },
    caption: {
      fontFamily: Typography.medium,
      fontSize: 15,
      lineHeight: 21,
      color: glass.onImage,
      textAlign: 'center',
    },
    viewersButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.modalBackdrop,
    },
    viewersText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.onImage,
    },
    confirmBackdrop: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.modalBackdrop,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    confirmCard: {
      width: '100%',
      maxWidth: FEED_GLASS.dialogMaxWidth,
      borderRadius: FEED_GLASS.dialogRadius,
      padding: 20,
      backgroundColor: glass.dialogFill,
      borderWidth: 1,
      borderColor: glass.modalBorder,
    },
    confirmTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    confirmBody: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      lineHeight: 19,
      color: glass.textSecondary,
      marginTop: 6,
    },
    confirmError: {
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
    confirmButton: {
      minWidth: 88,
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    confirmDanger: {
      backgroundColor: glass.dangerFill,
      borderColor: glass.dangerFill,
    },
    confirmCancelText: {
      fontFamily: Typography.semiBold,
      fontSize: 13.5,
      color: glass.textPrimary,
    },
    confirmDeleteText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: glass.danger,
    },
    optionList: {
      gap: 10,
      marginTop: 16,
    },
    optionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    optionText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.textPrimary,
    },
    optionDangerText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.danger,
    },
    optionCancelText: {
      fontFamily: Typography.medium,
      fontSize: 14,
      color: glass.textSecondary,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
