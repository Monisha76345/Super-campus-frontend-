import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { notifyVideoFeedScrolled, pauseAllVideos, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FloatingTabBar, GlassSheetLayout } from '@/constants/theme';
import { isAdminRole, useAuthSession } from '@/features/auth';
import { CampusPollsCard } from '@/features/community/components/campus-polls-card';
import { CommentsModal } from '@/features/community/components/comments-modal';
import { DiscoverImageViewer } from '@/features/community/components/discover-image-viewer';
import { FeedFilterTabs } from '@/features/community/components/feed-filter-tabs';
import { FeedHeader } from '@/features/community/components/feed-header';
import { PostCard } from '@/features/community/components/post-card';
import { PostComposer } from '@/features/community/components/post-composer';
import { SharePostModal } from '@/features/community/components/share-post-modal';
import { StoriesRow } from '@/features/community/components/stories-row';
import { StoryViewerModal } from '@/features/community/components/story-viewer-modal';
import { SubmissionsBanner } from '@/features/community/components/submissions-banner';
import { SubmissionsModal } from '@/features/community/components/submissions-modal';
import { FeedGlassDialog } from '@/features/community/components/feed-glass-dialog';
import { FEED_GLASS, FEED_GRADIENT_LOCATIONS } from '@/features/community/constants/feed-glass.constants';
import { useCommunityActions } from '@/features/community/hooks/use-community-actions';
import { useCommunityFeed, useMySubmissions } from '@/features/community/hooks/use-community-feed';
import { useStories } from '@/features/community/hooks/use-stories';
import { useStoryActions } from '@/features/community/hooks/use-story-actions';
import { createPostFormSchema } from '@/features/community/schemas/community.schema';
import { createStoryFormSchema } from '@/features/community/schemas/story.schema';
import type {
  CommunityPost,
  CommunityStory,
  ComposerMode,
  CreateStoryForm,
  FeedFilter,
  PostVisibility,
  StoryAuthorGroup,
} from '@/features/community/types/community.types';
import { toggleLikeOn } from '@/features/community/utils/post-media';
import {
  withNewStory,
  withoutStory,
  withStoryLiked,
  withStoryViewed,
} from '@/features/community/utils/story-utils';
import { AppBottomTabs, AppStickyHeader } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { openTab } from '@/lib/navigation/app-navigation';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme } from '@/theme/app-theme';

export function DiscoverFeedScreen() {
  const router = useRouter();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const glass = Colors.campusGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const { showAlert } = useAppAlert();
  const insets = useSafeAreaInsets();
  const tabBarTop =
    Math.max(insets.bottom, FloatingTabBar.minBottomInset) + FloatingTabBar.bottomGap + FloatingTabBar.height;
  const fabBottom = tabBarTop + FEED_GLASS.fabTabBarGap;
  const listBottomPadding = fabBottom + FEED_GLASS.listFabClearance;

  const { user } = useAuthSession();

  const [selectedFilter, setSelectedFilter] = useState<FeedFilter>('campus');
  const feed = useCommunityFeed(selectedFilter);
  const submissionsResource = useMySubmissions();
  const actions = useCommunityActions();
  const posts = feed.data ?? [];
  const submissions = submissionsResource.data;
  const setPosts = feed.setData;
  const refreshing = feed.isRefreshing;
  const storiesResource = useStories();
  const storyActions = useStoryActions();
  const storyGroups = storiesResource.data ?? [];
  const setStoryGroups = storiesResource.setData;
  const revalidateStories = storiesResource.revalidate;
  const markStoryViewed = storyActions.markViewed.mutate;
  const deleteStoryRequest = storyActions.deleteStory.mutate;
  const setStoryLikeRequest = storyActions.setLike.mutate;
  const replyToStoryRequest = storyActions.reply.mutate;
  const isSubmittingPost = actions.createPost.isPending || storyActions.createStory.isPending;

  const [composerMode, setComposerMode] = useState<ComposerMode>('post');
  const [storyViewer, setStoryViewer] = useState<{ groups: StoryAuthorGroup[]; groupIndex: number } | null>(null);
  const [activePostForComments, setActivePostForComments] = useState<CommunityPost | null>(null);
  const [activePostForShare, setActivePostForShare] = useState<CommunityPost | null>(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [showComposerModal, setShowComposerModal] = useState(false);
  const [activeViewerImages, setActiveViewerImages] = useState<string[]>([]);
  const [activeViewerIndex, setActiveViewerIndex] = useState(0);
  const [isViewerVisible, setIsViewerVisible] = useState(false);

  const handleOpenComposer = (mode: ComposerMode = 'post') => {
    pauseAllVideos();
    setComposerMode(mode);
    setShowComposerModal(true);
  };

  const handleOpenStoryGroup = (groupIndex: number) => {
    pauseAllVideos();
    setStoryViewer({ groups: storyGroups, groupIndex });
  };

  const handleCreateStory = async (form: CreateStoryForm): Promise<boolean> => {
    const parsed = createStoryFormSchema.safeParse(form);
    if (!parsed.success) {
      showAlert('Story Not Ready', firstIssueMessage(parsed.error), 'warning');
      return false;
    }
    try {
      const story = await storyActions.createStory.mutate(parsed.data);
      setStoryGroups((prev) => withNewStory(prev ?? [], story));
      setShowComposerModal(false);
      showAlert('Story Shared', 'Your story is live for the next 24 hours.', 'success');
      return true;
    } catch (err) {
      showAlert('Story Failed', errorMessage(err, 'Could not share your story. Please try again.'), 'error');
      return false;
    }
  };

  const handleStorySeen = useCallback(
    (story: CommunityStory) => {
      setStoryGroups((prev) => (prev ? withStoryViewed(prev, story.id) : prev));
      // A failed view receipt is not worth interrupting playback; reloading restores the server's unseen state.
      markStoryViewed(story.id).catch(() => void revalidateStories());
    },
    [markStoryViewed, setStoryGroups, revalidateStories],
  );

  const handleToggleStoryLike = useCallback(
    async (story: CommunityStory, liked: boolean): Promise<boolean> => {
      try {
        await setStoryLikeRequest(story.id, liked);
        setStoryGroups((prev) => (prev ? withStoryLiked(prev, story.id, liked) : prev));
        return true;
      } catch {
        // The viewer reverts its optimistic heart when this returns false.
        return false;
      }
    },
    [setStoryLikeRequest, setStoryGroups],
  );

  const handleReplyToStory = useCallback(
    async (story: CommunityStory, message: string): Promise<boolean> => {
      try {
        await replyToStoryRequest(story.id, message);
        return true;
      } catch {
        // The reply bar shows an inline retry message when this returns false.
        return false;
      }
    },
    [replyToStoryRequest],
  );

  const handleDeleteStory = useCallback(
    async (story: CommunityStory): Promise<boolean> => {
      try {
        await deleteStoryRequest(story.id);
        setStoryGroups((prev) => (prev ? withoutStory(prev, story.id) : prev));
        return true;
      } catch {
        // The viewer shows an inline retry message when this returns false.
        return false;
      }
    },
    [deleteStoryRequest, setStoryGroups],
  );

  const handleOpenImageViewer = (images: string[], initialIndex: number) => {
    pauseAllVideos();
    setActiveViewerImages(images);
    setActiveViewerIndex(initialIndex);
    setIsViewerVisible(true);
  };

  const handleCloseImageViewer = () => setIsViewerVisible(false);

  const onRefresh = async () => {
    await Promise.all([feed.refetch(), submissionsResource.revalidate(), storiesResource.revalidate()]);
  };

  const handleCreatePost = async (
    content: string,
    mediaUrls: string[],
    visibility: PostVisibility,
  ): Promise<boolean> => {
    const parsed = createPostFormSchema.safeParse({ content, mediaUrls, visibility });
    if (!parsed.success) {
      showAlert('Empty Post', firstIssueMessage(parsed.error), 'warning');
      return false;
    }
    try {
      const newPost = await actions.createPost.mutate(parsed.data);
      setPosts((prev) => [newPost, ...(prev ?? [])]);
      void submissionsResource.revalidate();
      setShowComposerModal(false);
      return true;
    } catch (err) {
      showAlert('Post Failed', errorMessage(err, 'Could not publish post. Please try again.'), 'error');
      return false;
    }
  };

  const handleToggleLike = async (postId: string) => {
    const toggle = toggleLikeOn(postId);
    setPosts((prev) => prev?.map(toggle) ?? prev);
    try {
      await actions.toggleLike.mutate(postId);
    } catch {
      setPosts((prev) => prev?.map(toggle) ?? prev);
    }
  };

  const handleOpenComments = (post: CommunityPost) => {
    pauseAllVideos();
    setActivePostForComments(post);
    setShowCommentsModal(true);
  };

  const handleAddComment = async (postId: string, text: string): Promise<boolean> => {
    try {
      await actions.addComment.mutate(postId, text);
      setPosts(
        (prev) => prev?.map((post) => (post.id === postId ? { ...post, commentCount: post.commentCount + 1 } : post)) ?? prev,
      );
      return true;
    } catch (err) {
      showAlert('Comment Failed', errorMessage(err, 'Could not post comment.'), 'error');
      return false;
    }
  };

  const handleDeletePost = (postId: string) => {
    showAlert('Delete Post', 'Are you sure you want to remove this post from the campus feed?', 'warning', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await actions.deletePost.mutate(postId);
            setPosts((prev) => prev?.filter((post) => post.id !== postId) ?? prev);
          } catch (err) {
            showAlert('Error', errorMessage(err, 'Failed to delete post.'), 'error');
          }
        },
      },
    ]);
  };

  const handleOpenShare = (post: CommunityPost) => {
    pauseAllVideos();
    setActivePostForShare(post);
  };

  const userInitial = (user?.fullName || user?.email || 'U').charAt(0);
  const isAdmin = isAdminRole(user?.role);

  const emptyTitle =
    selectedFilter === 'following'
      ? 'No posts from followed members yet'
      : selectedFilter === 'clubs'
      ? 'No club posts yet'
      : 'No posts yet';

  const emptySubtitle =
    selectedFilter === 'following'
      ? 'Connect with classmates in the Connect tab to see their posts here.'
      : selectedFilter === 'clubs'
      ? 'Club announcements, updates, and events will appear here.'
      : 'Be the first to share an update with your campus!';

  return (
    <View style={styles.container}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <LinearGradient
        colors={glass.gradient}
        locations={FEED_GRADIENT_LOCATIONS}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <AppStickyHeader onNotificationPress={() => router.push('/notifications')} />

      <View style={styles.sheet}>
        <FlatList
          data={feed.isLoading ? [] : posts}
          keyExtractor={(post) => post.id}
          renderItem={({ item: post }) => (
            <PostCard
              post={post}
              currentUserId={user?.id}
              isAdmin={isAdmin}
              onLike={handleToggleLike}
              onCommentPress={handleOpenComments}
              onSharePress={handleOpenShare}
              onDeletePress={handleDeletePost}
              onImagePress={handleOpenImageViewer}
              onPostHidden={(postId, blockedAuthorId) => {
                setPosts((prev) =>
                  (prev ?? []).filter((candidate) =>
                    blockedAuthorId ? candidate.authorId !== blockedAuthorId : candidate.id !== postId,
                  ),
                );
                if (blockedAuthorId) {
                  setStoryGroups((prev) =>
                    (prev ?? []).filter((candidate) => candidate.authorId !== blockedAuthorId),
                  );
                }
                void revalidateStories();
              }}
            />
          )}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: listBottomPadding }]}
          onScroll={notifyVideoFeedScrolled}
          onScrollBeginDrag={notifyVideoFeedScrolled}
          onScrollEndDrag={notifyVideoFeedScrolled}
          onMomentumScrollEnd={notifyVideoFeedScrolled}
          scrollEventThrottle={32}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor={glass.accent}
              colors={[glass.accent]}
            />
          }
          ListHeaderComponent={
            <>
              <FeedHeader
                isRefreshing={refreshing}
                onRefresh={onRefresh}
                onConnectPress={() => router.push('/connect')}
              />

              <StoriesRow
            groups={storyGroups}
            userInitial={userInitial.toUpperCase()}
            onOpenGroup={handleOpenStoryGroup}
            onAddStory={() => handleOpenComposer('story')}
          />

          <FeedFilterTabs
            selectedFilter={selectedFilter}
            onSelectFilter={setSelectedFilter}
          />

          <View style={styles.shareBarCard}>
            <View style={styles.shareBarAvatar}>
              <Text style={styles.shareBarAvatarText}>{userInitial.toUpperCase()}</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create post"
              onPress={() => handleOpenComposer()}
              style={styles.shareBarInputMock}>
              <Text style={styles.shareBarPlaceholder}>Share with your campus...</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Create post"
              onPress={() => handleOpenComposer()}
              style={({ pressed }) => [styles.shareBarPlusBtn, pressed && styles.pressedFade]}
              hitSlop={8}>
              <LinearGradient
                colors={glass.buttonGradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
                pointerEvents="none"
              />
              <Ionicons name="add" size={20} color={glass.onButton} />
            </Pressable>
          </View>

          {/* My Submissions Counter Banner */}
          <SubmissionsBanner
            count={submissions?.pendingCount || 0}
            onPressView={() => {
              pauseAllVideos();
              setShowSubmissionsModal(true);
            }}
          />

            </>
          }
          ListEmptyComponent={
            feed.isLoading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={glass.accent} />
              </View>
            ) : (
              <View style={styles.emptyFeedBox}>
                <View style={styles.emptyIconTile}>
                  <Ionicons
                    name={feed.error ? 'cloud-offline-outline' : 'newspaper-outline'}
                    size={22}
                    color={glass.iconTint}
                  />
                </View>
                <Text style={styles.emptyTitle}>{feed.error ? 'Could not load the feed' : emptyTitle}</Text>
                <Text style={styles.emptySubtitle}>{feed.error ?? emptySubtitle}</Text>
                {feed.error ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Try again"
                    onPress={onRefresh}
                    hitSlop={8}
                    style={({ pressed }) => [styles.retryButton, pressed && styles.pressedFade]}>
                    <Text style={styles.retryText}>Try again</Text>
                  </Pressable>
                ) : null}
              </View>
            )
          }
          ListFooterComponent={<CampusPollsCard />}
        />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Create post"
        onPress={() => handleOpenComposer()}
        style={({ pressed }) => [styles.fabButton, { bottom: fabBottom }, pressed && styles.fabPressed]}>
        <LinearGradient
          colors={glass.buttonGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />
        <Ionicons name="add" size={28} color={glass.onButton} />
      </Pressable>

      {showComposerModal && (
        <FeedGlassDialog visible onClose={() => setShowComposerModal(false)}>
          <PostComposer
            userInitial={userInitial}
            isSubmitting={isSubmittingPost}
            initialMode={composerMode}
            onClose={() => setShowComposerModal(false)}
            onSubmit={handleCreatePost}
            onSubmitStory={handleCreateStory}
          />
        </FeedGlassDialog>
      )}

      {storyViewer && (
        <StoryViewerModal
          groups={storyViewer.groups}
          initialGroupIndex={storyViewer.groupIndex}
          onClose={() => setStoryViewer(null)}
          onStorySeen={handleStorySeen}
          onDeleteStory={handleDeleteStory}
          onToggleLike={handleToggleStoryLike}
          onReply={handleReplyToStory}
          onModerationApplied={(blockedAuthorId) => {
            if (blockedAuthorId) {
              setPosts((prev) => (prev ?? []).filter((candidate) => candidate.authorId !== blockedAuthorId));
              setStoryGroups((prev) => (prev ?? []).filter((candidate) => candidate.authorId !== blockedAuthorId));
            }
            void revalidateStories();
          }}
        />
      )}

      {/* Share Post Modal */}
      {activePostForShare && (
        <SharePostModal post={activePostForShare} onClose={() => setActivePostForShare(null)} />
      )}

      {/* Floating Bottom Nav with Discover Active */}
      <AppBottomTabs
        activeTab="discover"
        onTabChange={(tab) => openTab(router, tab)}
        onCenterActionPress={() => router.push('/scan')}
      />

      {/* Comments Sheet Modal */}
      {showCommentsModal && (
      <CommentsModal
        visible
        post={activePostForComments}
        onClose={() => {
          setShowCommentsModal(false);
          setActivePostForComments(null);
        }}
        onAddComment={handleAddComment}
      />
      )}

      {/* Submissions Status Modal */}
      {showSubmissionsModal && (
        <SubmissionsModal visible data={submissions ?? null} onClose={() => setShowSubmissionsModal(false)} />
      )}

      {/* Fullscreen Image Viewer Modal */}
      {isViewerVisible && (
      <DiscoverImageViewer
        visible
        images={activeViewerImages}
        initialIndex={activeViewerIndex}
        onClose={handleCloseImageViewer}
      />
      )}
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    pressedFade: {
      opacity: 0.75,
    },
    fabPressed: {
      transform: [{ scale: 0.94 }],
    },
    container: {
      flex: 1,
      backgroundColor: glass.canvas,
    },
    sheet: {
      flex: 1,
      marginHorizontal: GlassSheetLayout.screenInset,
    },
    scrollContent: {
      paddingTop: 4,
    },
    shareBarCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      overflow: 'hidden',
      borderRadius: FEED_GLASS.chipRadius,
      borderWidth: 1.4,
      borderColor: glass.cardBorder,
      paddingHorizontal: 14,
      paddingVertical: 11,
      marginHorizontal: 12,
      marginBottom: 14,
      backgroundColor: glass.cardFill,
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.07,
      shadowRadius: 10,
      elevation: 3,
    },
    shareBarAvatar: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: glass.avatarFill,
      borderWidth: 1.5,
      borderColor: glass.avatarBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shareBarAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: glass.avatarText,
    },
    shareBarInputMock: {
      flex: 1,
      paddingVertical: 6,
    },
    shareBarPlaceholder: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: glass.textMuted,
    },
    shareBarPlusBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
    },
    fabButton: {
      position: 'absolute',
      right: 22,
      width: 54,
      height: 54,
      borderRadius: 27,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: glass.shadowFab,
      zIndex: 40,
    },
    centerBox: {
      paddingVertical: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyFeedBox: {
      paddingVertical: 32,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyIconTile: {
      width: 44,
      height: 44,
      borderRadius: 14,
      backgroundColor: glass.iconTileFill,
      borderWidth: 1,
      borderColor: glass.iconTileBorder,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: glass.textPrimary,
      marginBottom: 4,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      lineHeight: 19,
      color: glass.textSecondary,
      textAlign: 'center',
    },
    retryButton: {
      marginTop: 14,
      paddingHorizontal: 18,
      paddingVertical: 9,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipActiveFill,
      borderWidth: 1,
      borderColor: glass.chipActiveBorder,
    },
    retryText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.chipActiveText,
    },
  });
}
