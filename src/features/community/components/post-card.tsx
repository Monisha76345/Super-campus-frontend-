import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { PostVideoPlayer } from '@/components/ui';
import { ModerationMenuModal } from '@/components/ui/moderation-menu-modal';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { CommunityPost } from '@/features/community/types/community.types';
import { useColors, useThemedStyles } from '@/theme/app-theme';

const DOUBLE_TAP_DELAY_MS = 320;
const currentTimeMs = () => Date.now();

type PostCardProps = {
  post: CommunityPost;
  currentUserId?: string;
  isAdmin?: boolean;
  onLike: (postId: string) => void;
  onCommentPress: (post: CommunityPost) => void;
  onSharePress?: (post: CommunityPost) => void;
  onDeletePress?: (postId: string) => void;
  onImagePress?: (imageUrls: string[], initialIndex: number) => void;
  onPostHidden?: (postId: string, blockedAuthorId: string | null) => void;
}

export function PostCard({
  post,
  currentUserId,
  isAdmin,
  onLike,
  onCommentPress,
  onSharePress,
  onDeletePress,
  onImagePress,
  onPostHidden,
}: PostCardProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;

  const [isExpanded, setIsExpanded] = useState(false);
  const [reportVisible, setReportVisible] = useState(false);

  const isAuthor = Boolean(currentUserId && post.authorId === currentUserId);
  const canManage = isAuthor || isAdmin;

  // Double tap to like handling & animation
  const lastTapRef = useRef<number>(0);
  const heartScale = useState(() => new Animated.Value(0))[0];
  const heartOpacity = useState(() => new Animated.Value(0))[0];

  const triggerDoubleTapHeart = () => {
    if (!post.isLikedByMe) {
      onLike(post.id);
    }

    heartScale.setValue(0.4);
    heartOpacity.setValue(1);

    Animated.parallel([
      Animated.spring(heartScale, {
        toValue: 1.35,
        friction: 4,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.delay(450),
        Animated.timing(heartOpacity, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  };

  const handleCardPress = () => {
    const now = currentTimeMs();
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY_MS) {
      triggerDoubleTapHeart();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const isVideoUrl = (url: string) => {
    if (!url) return false;
    return /\.(mp4|mov|m4v|webm)(\?.*)?$/i.test(url) || url.includes('/video/') || url.includes('type=video') || url.includes('ext=.mp4') || url.includes('.mp4') || url.includes('.mov');
  };

  const imageUrls = useMemo(
    () => (post.mediaUrls || []).filter((url) => !isVideoUrl(url)),
    [post.mediaUrls],
  );

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return 'Recently';
    }
  };

  const authorInfo = useMemo(() => {
    const rawName = post.authorName || 'Campus Member';
    const rawHandle = post.authorHandle;

    const dotIndex = rawName.indexOf('.');
    const usnPattern = /^[0-9][a-zA-Z]{2}[0-9]{2}/i;

    if (dotIndex > 0 && usnPattern.test(rawName.slice(0, dotIndex))) {
      const namePart = rawName.slice(dotIndex + 1);
      const cleanName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
      const handle = rawHandle || `@${rawName.toLowerCase()}`;
      return {
        displayName: cleanName,
        handle,
        initial: cleanName.charAt(0).toUpperCase(),
      };
    }

    const cleanHandle = rawHandle
      ? rawHandle.startsWith('@')
        ? rawHandle
        : `@${rawHandle}`
      : `@${rawName.toLowerCase().replace(/\s+/g, '')}`;

    return {
      displayName: rawName,
      handle: cleanHandle,
      initial: rawName.charAt(0).toUpperCase(),
    };
  }, [post.authorName, post.authorHandle]);

  const hasMedia = post.mediaUrls && post.mediaUrls.length > 0;
  const contentIsLong = post.content && post.content.length > 90;
  const displayedContent =
    contentIsLong && !isExpanded ? `${post.content.slice(0, 90)}...` : post.content;

  return (
    <Pressable onPress={handleCardPress} style={styles.card}>
      {/* Animated Floating Double-Tap Heart Overlay */}
      <Animated.View
        pointerEvents="none"
        style={[
          styles.doubleTapHeartContainer,
          {
            opacity: heartOpacity,
            transform: [{ scale: heartScale }],
          },
        ]}>
        <Ionicons name="heart" size={88} color={glass.like} />
      </Animated.View>

      {/* 1. Instagram-Style Header */}
      <View style={styles.headerRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{authorInfo.initial}</Text>
        </View>

        <View style={styles.authorColumn}>
          <Text style={styles.authorName}>{authorInfo.displayName}</Text>
          <Text style={styles.authorHandleAndDate}>
            {authorInfo.handle} · {formatDate(post.createdAt)}
          </Text>
        </View>

        <View style={styles.headerRight}>
          <View style={styles.campusTagPill}>
            <Text style={styles.campusTagText}>
              {post.campusId?.toUpperCase()}
            </Text>
          </View>

          {canManage && onDeletePress && (
            <Pressable
              onPress={() => onDeletePress(post.id)}
              hitSlop={8}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
              <Ionicons name="trash-outline" size={17} color={glass.danger} />
            </Pressable>
          )}

          {!isAuthor ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Post options"
              onPress={() => setReportVisible(true)}
              hitSlop={8}
              style={({ pressed }) => [styles.iconBtn, pressed && styles.pressed]}>
              <Ionicons name="ellipsis-vertical" size={17} color={glass.textMuted} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* 2. Media Attachments FIRST (Instagram Layout: Big, Prominent Photos & Videos) */}
      {hasMedia && (
        <View style={styles.mediaContainer}>
          {post.mediaUrls.map((url, idx) => {
            if (isVideoUrl(url)) {
              return (
                <PostVideoPlayer
                  key={url + idx}
                  uri={url}
                  onLike={() => onLike(post.id)}
                  isLiked={post.isLikedByMe}
                />
              );
            }

            const photoIdx = imageUrls.indexOf(url);
            return (
              <Pressable
                key={url + idx}
                style={styles.imageFrame}
                onPress={() => {
                  if (onImagePress && imageUrls.length > 0) {
                    onImagePress(imageUrls, photoIdx >= 0 ? photoIdx : 0);
                  } else {
                    handleCardPress();
                  }
                }}>
                <Image
                  source={{ uri: url }}
                  style={styles.postImage}
                  contentFit="cover"
                  transition={250}
                />
              </Pressable>
            );
          })}
        </View>
      )}

      {/* 3. Interaction Bar: Like, Comment, Share */}
      <View style={styles.actionRow}>
        <View style={styles.actionLeft}>
          {/* Like */}
          <Pressable
            onPress={() => onLike(post.id)}
            hitSlop={8}
            style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}>
            <Ionicons
              name={post.isLikedByMe ? 'heart' : 'heart-outline'}
              size={24}
              color={post.isLikedByMe ? glass.like : glass.textPrimary}
            />
          </Pressable>

          {/* Comment */}
          <Pressable
            onPress={() => onCommentPress(post)}
            hitSlop={8}
            style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}>
            <Ionicons name="chatbubble-outline" size={22} color={glass.textPrimary} />
          </Pressable>

          {/* Share */}
          <Pressable
            onPress={() => onSharePress?.(post)}
            hitSlop={8}
            style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}>
            <Ionicons name="paper-plane-outline" size={22} color={glass.textPrimary} />
          </Pressable>
        </View>

        <Text style={styles.likesCountText}>
          {post.likeCount} {post.likeCount === 1 ? 'like' : 'likes'}
        </Text>
      </View>

      {/* 4. Instagram Caption / Description with "more" button */}
      {post.content ? (
        <View style={styles.captionContainer}>
          <Text style={styles.captionText}>
            <Text style={styles.captionAuthor}>{authorInfo.displayName} </Text>
            {displayedContent}
            {contentIsLong && (
              <Text
                onPress={() => setIsExpanded((prev) => !prev)}
                style={styles.moreButtonText}>
                {isExpanded ? ' less' : ' more'}
              </Text>
            )}
          </Text>
        </View>
      ) : null}

      {/* 5. Comments Counter Link */}
      {post.commentCount > 0 && (
        <Pressable
          onPress={() => onCommentPress(post)}
          hitSlop={4}
          style={styles.viewCommentsLink}>
          <Text style={styles.viewCommentsText}>
            View all {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
          </Text>
        </Pressable>
      )}

      {reportVisible ? (
        <ModerationMenuModal
          visible={reportVisible}
          targetType="DISCOVER_POST"
          targetId={post.id}
          targetTitle={post.content?.slice(0, 140)}
          targetAuthorId={post.authorId}
          targetAuthorName={post.authorName}
          targetLabel="Post"
          onClose={() => setReportVisible(false)}
          onReported={({ blockedUser }) => onPostHidden?.(post.id, blockedUser ? post.authorId : null)}
          onUserBlocked={(blockedAuthorId) => onPostHidden?.(post.id, blockedAuthorId)}
        />
      ) : null}
    </Pressable>
  );
}

function createStyles(colors: ColorTokens) {
  const glass = colors.campusGlass;
  return StyleSheet.create({
    card: {
      overflow: 'hidden',
      borderRadius: FEED_GLASS.cardRadius,
      borderWidth: 1.4,
      borderColor: glass.cardBorder,
      paddingVertical: 15,
      paddingHorizontal: 15,
      marginHorizontal: 12,
      marginBottom: 14,
      backgroundColor: glass.cardFill,
      position: 'relative',
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.08,
      shadowRadius: 12,
      elevation: 3,
    },
    doubleTapHeartContainer: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      marginBottom: 12,
    },
    avatarCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: glass.avatarFill,
      borderWidth: 1.5,
      borderColor: glass.avatarBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: glass.avatarText,
    },
    authorColumn: {
      flex: 1,
    },
    authorName: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.textPrimary,
    },
    authorHandleAndDate: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: glass.textMuted,
      marginTop: 1,
    },
    headerRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    campusTagPill: {
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    campusTagText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: glass.pillText,
      letterSpacing: 0.5,
    },
    iconBtn: {
      padding: 6,
      borderRadius: 10,
      backgroundColor: glass.dangerFill,
    },
    mediaContainer: {
      borderRadius: 14,
      overflow: 'hidden',
      marginBottom: 12,
      gap: 8,
    },
    imageFrame: {
      width: '100%',
      aspectRatio: 1,
      borderRadius: 14,
      overflow: 'hidden',
      backgroundColor: glass.mediaPlaceholder,
    },
    postImage: {
      width: '100%',
      height: '100%',
    },
    actionRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 6,
      marginBottom: 4,
    },
    actionLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    iconAction: {
      padding: 2,
    },
    likesCountText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.textPrimary,
    },
    captionContainer: {
      marginTop: 2,
      marginBottom: 6,
    },
    captionText: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      lineHeight: 20,
      color: glass.textBody,
    },
    captionAuthor: {
      fontFamily: Typography.bold,
      color: glass.textPrimary,
    },
    moreButtonText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.accent,
    },
    viewCommentsLink: {
      marginTop: 2,
    },
    viewCommentsText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.textMuted,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
