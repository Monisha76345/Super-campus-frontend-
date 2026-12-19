import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { notifyVideoFeedScrolled, pauseAllVideos, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { isAdminRole, useAuthSession } from '@/features/auth';
import { CampusPollsCard } from '@/features/community/components/campus-polls-card';
import { CommentsModal } from '@/features/community/components/comments-modal';
import { DiscoverImageViewer } from '@/features/community/components/discover-image-viewer';
import { FeedFilterTabs } from '@/features/community/components/feed-filter-tabs';
import { FeedHeader } from '@/features/community/components/feed-header';
import { PostCard } from '@/features/community/components/post-card';
import { PostComposer } from '@/features/community/components/post-composer';
import { SharePostModal } from '@/features/community/components/share-post-modal';
import { SubmissionsBanner } from '@/features/community/components/submissions-banner';
import { SubmissionsModal } from '@/features/community/components/submissions-modal';
import { useCommunityActions } from '@/features/community/hooks/use-community-actions';
import { useCommunityFeed, useMySubmissions } from '@/features/community/hooks/use-community-feed';
import { createPostFormSchema } from '@/features/community/schemas/community.schema';
import type { CommunityPost, FeedFilter, PostVisibility } from '@/features/community/types/community.types';
import { toggleLikeOn } from '@/features/community/utils/post-media';
import { AppBottomTabs } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { openTab } from '@/lib/navigation/app-navigation';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme } from '@/theme/app-theme';

const DEFAULT_CAMPUS_NAME = 'NMIT Campus';

export function DiscoverFeedScreen() {
  const router = useRouter();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);
  const { showAlert } = useAppAlert();

  const { user } = useAuthSession();
  const campusName = user?.campusName || DEFAULT_CAMPUS_NAME;

  const [selectedFilter, setSelectedFilter] = useState<FeedFilter>('campus');
  const feed = useCommunityFeed(selectedFilter);
  const submissionsResource = useMySubmissions();
  const actions = useCommunityActions();
  const posts = feed.data ?? [];
  const submissions = submissionsResource.data;
  const setPosts = feed.setData;
  const refreshing = feed.isRefreshing;
  const isSubmittingPost = actions.createPost.isPending;

  const [activePostForComments, setActivePostForComments] = useState<CommunityPost | null>(null);
  const [activePostForShare, setActivePostForShare] = useState<CommunityPost | null>(null);
  const [showCommentsModal, setShowCommentsModal] = useState(false);
  const [showSubmissionsModal, setShowSubmissionsModal] = useState(false);
  const [showComposerModal, setShowComposerModal] = useState(false);
  const [activeViewerImages, setActiveViewerImages] = useState<string[]>([]);
  const [activeViewerIndex, setActiveViewerIndex] = useState(0);
  const [isViewerVisible, setIsViewerVisible] = useState(false);

  const handleOpenComposer = () => {
    pauseAllVideos();
    setShowComposerModal(true);
  };

  const handleOpenImageViewer = (images: string[], initialIndex: number) => {
    pauseAllVideos();
    setActiveViewerImages(images);
    setActiveViewerIndex(initialIndex);
    setIsViewerVisible(true);
  };

  const handleCloseImageViewer = () => setIsViewerVisible(false);

  const onRefresh = async () => {
    await Promise.all([feed.refetch(), submissionsResource.revalidate()]);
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
      {/* Feed Top Header Bar */}
      <FeedHeader
        campusName={campusName}
        isRefreshing={refreshing}
        onRefresh={onRefresh}
        onProfilePress={() => router.push('/profile')}
        onNotificationPress={() => router.push('/notifications')}
        onConnectPress={() => router.push('/connect')}
      />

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
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={notifyVideoFeedScrolled}
        onScrollBeginDrag={notifyVideoFeedScrolled}
        onScrollEndDrag={notifyVideoFeedScrolled}
        onMomentumScrollEnd={notifyVideoFeedScrolled}
        scrollEventThrottle={32}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary.cyan}
            colors={[Colors.primary.cyan]}
          />
        }
        ListHeaderComponent={
          <>
        {/* Filter Pills: Campus / Following / Clubs */}
        <FeedFilterTabs
          selectedFilter={selectedFilter}
          onSelectFilter={setSelectedFilter}
        />

        {/* Collapsed "Share with campus" trigger bar with '+' Icon */}
        <View style={styles.shareBarCard}>
          <View style={styles.shareBarAvatar}>
            <Text style={styles.shareBarAvatarText}>{userInitial.toUpperCase()}</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create post"
            onPress={handleOpenComposer}
            style={styles.shareBarInputMock}>
            <Text style={styles.shareBarPlaceholder}>Share with your campus...</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create post"
            onPress={handleOpenComposer}
            style={({ pressed }) => [styles.shareBarPlusBtn, pressed && styles.pressedFade]}
            hitSlop={8}>
            <Ionicons name="add" size={20} color={Colors.text.onBrand} />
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
              <ActivityIndicator size="large" color={Colors.primary.cyan} />
            </View>
          ) : (
            <View style={styles.emptyFeedBox}>
              <Text style={styles.emptyTitle}>{feed.error ? 'Could not load the feed' : emptyTitle}</Text>
              <Text style={styles.emptySubtitle}>{feed.error ?? emptySubtitle}</Text>
              {feed.error ? (
                <Pressable accessibilityRole="button" onPress={onRefresh} hitSlop={8}>
                  <Text style={styles.emptyTitle}>Try again</Text>
                </Pressable>
              ) : null}
            </View>
          )
        }
        ListFooterComponent={<CampusPollsCard />}
      />

      {/* Floating Action Button (FAB) '+' */}
      <Pressable
        onPress={handleOpenComposer}
        style={({ pressed }) => [
          styles.fabButton,
          pressed && styles.fabPressed,
        ]}>
        <Ionicons name="add" size={28} color={Colors.text.onBrand} />
      </Pressable>

      {/* Post Composer Sheet / Modal */}
      {showComposerModal && (
      <Modal
        visible
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowComposerModal(false)}>
        <View style={[styles.composerModalContainer, { backgroundColor: Colors.background.canvas }]}>
          <PostComposer
            userInitial={userInitial}
            isSubmitting={isSubmittingPost}
            onClose={() => setShowComposerModal(false)}
            onSubmit={handleCreatePost}
          />
        </View>
      </Modal>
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

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    pressedFade: {
      opacity: 0.75,
    },
    fabPressed: {
      transform: [{ scale: 0.94 }],
    },
    container: {
      flex: 1,
      backgroundColor: Colors.background.canvas,
    },
    scrollContent: {
      paddingBottom: 130, // Clearance for floating bottom bar and FAB
    },
    shareBarCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: isDark ? '#1E293B' : 'rgba(15, 23, 42, 0.08)',
      paddingHorizontal: 14,
      paddingVertical: 10,
      marginHorizontal: 16,
      marginBottom: 14,
      shadowColor: isDark ? '#000' : 'rgba(0,0,0,0.06)',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: isDark ? 0.2 : 0.06,
      shadowRadius: 6,
      elevation: 2,
    },
    shareBarAvatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: isDark ? '#0E7490' : Colors.primary.main,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shareBarAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    shareBarInputMock: {
      flex: 1,
      paddingVertical: 6,
    },
    shareBarPlaceholder: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: isDark ? '#64748B' : '#94A3B8',
    },
    shareBarPlusBtn: {
      width: 30,
      height: 30,
      borderRadius: 15,
      backgroundColor: '#2563EB',
      alignItems: 'center',
      justifyContent: 'center',
    },
    fabButton: {
      position: 'absolute',
      right: 20,
      bottom: 90,
      width: 54,
      height: 54,
      borderRadius: 27,
      backgroundColor: '#2563EB',
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#2563EB',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.45,
      shadowRadius: 10,
      elevation: 6,
      zIndex: 40,
    },
    composerModalContainer: {
      flex: 1,
      paddingTop: 20,
    },
    centerBox: {
      paddingVertical: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyFeedBox: {
      paddingVertical: 40,
      paddingHorizontal: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyTitle: {
      fontSize: 16,
      fontWeight: '700',
      color: Colors.text.primary,
      marginBottom: 4,
    },
    emptySubtitle: {
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
    },
  });
}
