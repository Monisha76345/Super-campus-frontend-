import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, usePathname, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlowBackground, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FloatingTabBar } from '@/constants/theme';
import { useAuthedImageSource, useSessionAuth } from '@/features/auth';
import { CreateGroupModal } from '@/features/chat/components/create-group-modal';
import { INBOX_GLASS } from '@/features/chat/constants/inbox-glass.constants';
import { useChatActions } from '@/features/chat/hooks/use-chat-actions';
import { useChatThreads } from '@/features/chat/hooks/use-chat-threads';
import { useDebouncedUserSearch } from '@/features/chat/hooks/use-debounced-user-search';
import { useSuggestedUsers } from '@/features/chat/hooks/use-suggested-users';
import { inboxRouteParamsSchema } from '@/features/chat/schemas/chat.schema';
import { ChatDetailScreen } from '@/features/chat/screens/chat-detail-screen';
import type { ChatThread, ParticipantSummary, SearchUser } from '@/features/chat/types/chat.types';
import { glassBlurIntensity } from '@/features/chat/utils/glass-blur';
import { AppBottomTabs, AppStickyHeader } from '@/layouts';
import { errorMessage } from '@/lib/api/error-message';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { openTab } from '@/lib/navigation/app-navigation';
import { useAppTheme } from '@/theme/app-theme';

export function InboxScreen() {
  const router = useRouter();
  const pathname = usePathname();
  const rawParams = useLocalSearchParams();
  const parsedParams = inboxRouteParamsSchema.safeParse(rawParams);
  const params = parsedParams.success ? parsedParams.data : {};
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const glass = Colors.chatGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const imageSource = useAuthedImageSource();
  const insets = useSafeAreaInsets();
  /** Clear the floating tab capsule + its offset + a gap so the sheet's bottom corners stay visible. */
  const glassSheetBottom =
    Math.max(insets.bottom, FloatingTabBar.minBottomInset) +
    FloatingTabBar.bottomGap +
    FloatingTabBar.height +
    INBOX_GLASS.sheetTabBarGap;
  const session = useSessionAuth();
  const { showAlert } = useAppAlert();

  const threadsResource = useChatThreads();
  const suggestionsResource = useSuggestedUsers();
  const chatActions = useChatActions();
  const threads = useMemo(() => threadsResource.data ?? [], [threadsResource.data]);
  const suggestedUsers = useMemo(() => suggestionsResource.data ?? [], [suggestionsResource.data]);
  const loading = threadsResource.isLoading;
  const refreshing = threadsResource.isRefreshing;
  const startDirect = chatActions.startDirect.mutate;
  const refetchThreads = threadsResource.refetch;

  // Active chat state
  const [activeThread, setActiveThread] = useState<{
    id: string;
    recipient: ParticipantSummary;
    type?: ChatThread['type'];
    name?: string | null;
    participantsCount?: number;
    initialDraft?: string;
  } | null>(null);

  // Group creation modal state
  const [createGroupModalVisible, setCreateGroupModalVisible] = useState(false);

  const { recipientId, recipientName = 'Recruiter', threadId, opportunityTitle, opportunityCompany } = params;

  // Deep link (e.g. "Message recruiter") opens the direct conversation immediately.
  useEffect(() => {
    if (!recipientId) return;
    const draftText = opportunityTitle
      ? `Hi, I am interested in the "${opportunityTitle}" ${opportunityCompany ? `at ${opportunityCompany}` : ''} opportunity. Could you share more details?`
      : '';
    const fallbackRecipient: ParticipantSummary = {
      userId: recipientId,
      fullName: recipientName,
      usn: null,
      role: 'Recruiter',
      initials: recipientName.slice(0, 2).toUpperCase(),
      department: 'Campus Opportunities',
    };

    let cancelled = false;
    startDirect(recipientId)
      .then((thread) => ({ id: thread.id, recipient: thread.recipient }))
      .catch(() => ({ id: threadId || `direct-${recipientId}`, recipient: fallbackRecipient }))
      .then(({ id, recipient }) => {
        if (!cancelled) setActiveThread({ id, recipient, type: 'DIRECT', initialDraft: draftText });
      });
    return () => {
      cancelled = true;
    };
  }, [recipientId, recipientName, threadId, opportunityTitle, opportunityCompany, startDirect]);

  // Hardware back inside an open chat must return to the inbox list — not Home.
  useEffect(() => {
    if (!activeThread) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setActiveThread(null);
      void refetchThreads();
      return true;
    });
    return () => sub.remove();
  }, [activeThread, refetchThreads]);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const { results: searchResults, isSearching: searching } = useDebouncedUserSearch(searchQuery);
  const [startingChatUserId, setStartingChatUserId] = useState<string | null>(null);

  const loadThreadsAndSuggestions = async () => {
    await threadsResource.refetch();
    await suggestionsResource.refetch();
  };

  const activeThreads = useMemo(() => {
    return threads.filter(
      (t) => t.type === 'GROUP' || (t.lastMessageText && t.lastMessageText.trim().length > 0),
    );
  }, [threads]);

  type InboxListRow =
    | { kind: 'thread'; item: ChatThread }
    | { kind: 'user'; item: SearchUser };

  const isSearching = searchQuery.trim().length > 0;
  const rows: InboxListRow[] = useMemo(() => {
    if (isSearching) {
      return searching ? [] : searchResults.map((item) => ({ kind: 'user', item }));
    }
    if (loading) {
      return [];
    }
    if (activeThreads.length === 0) {
      return suggestedUsers.map((item) => ({ kind: 'user', item }));
    }
    return activeThreads.map((item) => ({ kind: 'thread', item }));
  }, [isSearching, searching, searchResults, loading, activeThreads, suggestedUsers]);

  const handleStartChatWithUser = async (targetUser: SearchUser) => {
    setStartingChatUserId(targetUser.userId);
    try {
      const thread = await startDirect(targetUser.userId);
      setSearchQuery('');
      setActiveThread({
        id: thread.id,
        type: 'DIRECT',
        recipient: {
          userId: targetUser.userId,
          fullName: targetUser.fullName,
          usn: targetUser.usn,
          role: targetUser.role,
          initials: targetUser.initials,
          department: targetUser.department,
          photoKey: targetUser.photoKey,
        },
      });
      void threadsResource.refetch();
    } catch (err) {
      showAlert('Could Not Start Chat', errorMessage(err, 'Could not open chat.'), 'error');
    } finally {
      setStartingChatUserId(null);
    }
  };

  const handleOpenThread = (thread: ChatThread) => {
    setActiveThread({
      id: thread.id,
      recipient: thread.recipient,
      type: thread.type,
      name: thread.name,
      participantsCount: thread.participantsCount,
    });
  };

  if (activeThread && session) {
    return (
      <ChatDetailScreen
        threadId={activeThread.id}
        recipient={activeThread.recipient}
        isGroup={activeThread.type === 'GROUP'}
        groupName={activeThread.name}
        participantsCount={activeThread.participantsCount}
        initialDraft={activeThread.initialDraft}
        onBack={() => {
          setActiveThread(null);
          void threadsResource.refetch();
        }}
        onUpdateGroup={(updatedName, updatedCount) => {
          setActiveThread((prev) =>
            prev ? { ...prev, name: updatedName, participantsCount: updatedCount } : null,
          );
          threadsResource.setData((prev) =>
            prev?.map((t) =>
              t.id === activeThread.id ? { ...t, name: updatedName, participantsCount: updatedCount } : t,
            ),
          );
        }}
      />
    );
  }

  const renderThreadCard = ({ item }: { item: ChatThread }) => {
    const isGroup = item.type === 'GROUP';
    const subtitle = item.lastMessageText
      ? item.lastMessageText
      : isGroup
        ? 'Group created · Tap to say hello'
        : 'No messages yet';
    const photoUri = isGroup ? item.photoKey || null : profilePhotoUri(item.recipient.photoKey ?? null);
    const threadTitle = isGroup ? item.name || item.recipient.fullName : item.recipient.fullName;

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open chat with ${threadTitle}`}
        onPress={() => handleOpenThread(item)}
        style={({ pressed }) => [
          styles.threadCard,
          !isDark && styles.threadCardLight,
          pressed && styles.threadCardPressed,
        ]}>
        <View style={[styles.avatarCircle, isGroup && styles.groupAvatarCircle]}>
          {photoUri ? (
            <Image source={imageSource(photoUri)} style={styles.avatarImage} contentFit="cover" transition={150} />
          ) : isGroup ? (
            <Ionicons name="people" size={22} color={Colors.text.onBrand} />
          ) : (
            <Text style={styles.avatarText}>{item.recipient.initials}</Text>
          )}
        </View>

        <View style={styles.threadInfo}>
          <View style={styles.threadTitleRow}>
            <Text style={styles.recipientName} numberOfLines={1}>
              {threadTitle}
            </Text>
            {isGroup ? (
              <View style={[styles.groupBadge, !isDark && styles.groupBadgeLight]}>
                <Text style={[styles.groupBadgeText, !isDark && styles.groupBadgeTextLight]}>Group</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.lastMessageText} numberOfLines={1}>
            {subtitle}
          </Text>
        </View>

        {item.formattedDate ? <Text style={styles.dateText}>{item.formattedDate}</Text> : null}
      </Pressable>
    );
  };

  const renderSearchResultItem = ({ item }: { item: SearchUser }) => {
    const isStarting = startingChatUserId === item.userId;
    const photoUri = profilePhotoUri(item.photoKey ?? null);

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Chat with ${item.fullName}`}
        onPress={() => handleStartChatWithUser(item)}
        style={({ pressed }) => [styles.searchResultCard, pressed && styles.threadCardPressed]}>
        <View style={styles.avatarCircle}>
          {photoUri ? (
            <Image source={imageSource(photoUri)} style={styles.avatarImage} contentFit="cover" transition={150} />
          ) : (
            <Text style={styles.avatarText}>{item.initials}</Text>
          )}
        </View>
        <View style={styles.threadInfo}>
          <Text style={styles.recipientName} numberOfLines={1}>
            {item.fullName}
          </Text>
          <Text style={styles.searchUserMeta} numberOfLines={1}>
            {item.usn ? `${item.usn} · ` : ''}
            {item.department || item.role}
          </Text>
        </View>
        <View style={styles.chatActionBtn}>
          {isStarting ? (
            <ActivityIndicator size="small" color={glass.accent} />
          ) : (
            <Ionicons name="chatbubble-ellipses" size={20} color={glass.accent} />
          )}
        </View>
      </Pressable>
    );
  };

  const listHeader = (
    <>
      <View style={[styles.header, !isDark && styles.headerLightCard]}>
        {!isDark ? (
          <>
            <LinearGradient
              colors={['#2E3390', '#3940AB', '#434BC2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.headerGlowOrb} pointerEvents="none" />
          </>
        ) : null}
        <View style={styles.headerTextBlock}>
          <Text style={[styles.headerTitle, !isDark && styles.headerTitleLight]} accessibilityRole="header">
            Messages
          </Text>
          <Text style={[styles.headerSubtitle, !isDark && styles.headerSubtitleLight]} numberOfLines={1}>
            Chat with campus members
          </Text>
        </View>
        <View style={styles.headerRightActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create new group"
            onPress={() => setCreateGroupModalVisible(true)}
            hitSlop={12}
            style={({ pressed }) => [
              styles.headerCircleBtn,
              !isDark && styles.headerCircleBtnLight,
              pressed && styles.pressedOpacity,
            ]}>
            <Ionicons name="people" size={20} color={!isDark ? '#FFFFFF' : glass.textPrimary} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh messages"
            onPress={() => void loadThreadsAndSuggestions()}
            hitSlop={12}
            style={({ pressed }) => [
              styles.headerCircleBtn,
              !isDark && styles.headerCircleBtnLight,
              pressed && styles.pressedOpacity,
            ]}>
            <Ionicons name="refresh" size={20} color={!isDark ? '#FFFFFF' : glass.textPrimary} />
          </Pressable>
        </View>
      </View>

      <View style={styles.searchBarWrapper}>
        <View style={[styles.searchBar, !isDark && styles.searchBarLight]}>
          <BlurView
            intensity={glassBlurIntensity(INBOX_GLASS.searchBlurRatio)}
            tint={scheme}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.searchBarFill} pointerEvents="none" />
          <Ionicons name="search" size={19} color={glass.textMuted} style={styles.searchIcon} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search by Name or USN to chat..."
            placeholderTextColor={glass.textMuted}
            autoCorrect={false}
            style={styles.searchInput}
          />
          {searchQuery ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => setSearchQuery('')}
              hitSlop={8}>
              <Ionicons name="close-circle" size={18} color={glass.textSecondary} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {isSearching ? (
        <Text style={styles.sectionHeaderLabel}>
          {searching ? 'Searching campus members...' : `Campus members (${searchResults.length})`}
        </Text>
      ) : !loading && activeThreads.length === 0 ? (
        <>
          <View style={styles.emptyHeaderBox}>
            <Ionicons name="chatbubbles-outline" size={48} color={glass.textMuted} style={styles.emptyIcon} />
            <Text style={styles.emptyTitle}>No messages yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap any campus member below or search above by Name or USN to start chatting!
            </Text>
          </View>
          {suggestedUsers.length > 0 ? (
            <Text style={styles.sectionHeaderLabel}>Campus members ({suggestedUsers.length})</Text>
          ) : null}
        </>
      ) : !isDark && activeThreads.length > 0 ? (
        <View style={styles.recentHeaderRow}>
          <Text style={styles.recentHeaderTitle}>Recent Chats</Text>
          <View style={styles.recentCountPill}>
            <Text style={styles.recentCountText}>{activeThreads.length}</Text>
          </View>
        </View>
      ) : null}
    </>
  );

  const listEmpty = isSearching ? (
    searching ? (
      <View style={styles.centerBox}>
        <ActivityIndicator size="small" color={glass.accent} />
      </View>
    ) : (
      <View style={styles.centerBox}>
        <Text style={styles.emptyText}>No student or staff found for “{searchQuery}”.</Text>
      </View>
    )
  ) : loading ? (
    <View style={styles.centerBox}>
      <ActivityIndicator size="large" color={glass.accent} />
    </View>
  ) : undefined;

  const listRefreshControl = (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={() => void loadThreadsAndSuggestions()}
      tintColor={glass.accent}
      colors={[glass.accent]}
    />
  );

  return (
    <View style={styles.screen}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      {/* Atmospheric navy → cobalt background */}
      <GlowBackground />

      <AppStickyHeader showBackButton={pathname === '/messages'} />

      <FlatList
        data={rows}
        keyExtractor={(row) => (row.kind === 'thread' ? `thread-${row.item.id}` : `user-${row.item.userId}`)}
        renderItem={({ item: row }) =>
          row.kind === 'thread'
            ? renderThreadCard({ item: row.item })
            : renderSearchResultItem({ item: row.item })
        }
        ListHeaderComponent={listHeader}
        ListEmptyComponent={listEmpty}
        contentContainerStyle={[styles.listContent, { paddingBottom: glassSheetBottom }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        refreshControl={listRefreshControl}
      />

      {session && createGroupModalVisible ? (
        <CreateGroupModal
          visible={createGroupModalVisible}
          directoryUsers={suggestedUsers}
          onClose={() => setCreateGroupModalVisible(false)}
          onGroupCreated={(newThread) => {
            setCreateGroupModalVisible(false);
            setActiveThread({
              id: newThread.id,
              recipient: newThread.recipient,
              type: 'GROUP',
              name: newThread.name,
              participantsCount: newThread.participantsCount,
            });
            void loadThreadsAndSuggestions();
          }}
        />
      ) : null}

      <AppBottomTabs activeTab="community" onTabChange={(tab) => openTab(router, tab)} />
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.chatGlass;
  return StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: glass.canvas,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      paddingTop: 10,
      paddingBottom: 14,
      gap: 12,
    },
    headerTextBlock: {
      flex: 1,
      paddingRight: 8,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 30,
      color: glass.textPrimary,
      letterSpacing: -0.4,
    },
    headerSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      marginTop: 4,
      lineHeight: 18,
    },
    headerRightActions: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingTop: 4,
      flexShrink: 0,
    },
    headerCircleBtn: {
      width: INBOX_GLASS.circleBtnSize,
      height: INBOX_GLASS.circleBtnSize,
      borderRadius: INBOX_GLASS.circleBtnSize / 2,
      backgroundColor: glass.circle,
      borderWidth: 1,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerLightCard: {
      borderRadius: 22,
      paddingHorizontal: 18,
      paddingVertical: 16,
      marginBottom: 14,
      overflow: 'hidden',
      shadowColor: '#2E3390',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.18,
      shadowRadius: 16,
      elevation: 5,
    },
    headerTitleLight: {
      color: '#FFFFFF',
    },
    headerSubtitleLight: {
      color: '#E0E7FF',
    },
    headerCircleBtnLight: {
      backgroundColor: 'rgba(255, 255, 255, 0.16)',
      borderColor: 'rgba(255, 255, 255, 0.28)',
    },
    headerGlowOrb: {
      position: 'absolute',
      right: -28,
      top: -36,
      width: 140,
      height: 140,
      borderRadius: 70,
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    recentHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 4,
      marginTop: 4,
      marginBottom: 2,
    },
    recentHeaderTitle: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: '#313491',
      letterSpacing: 0.2,
    },
    recentCountPill: {
      backgroundColor: '#EEF2FF',
      borderWidth: 1,
      borderColor: '#C7D2FE',
      borderRadius: 10,
      paddingHorizontal: 8,
      paddingVertical: 2,
    },
    recentCountText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: '#313491',
    },
    pressedOpacity: {
      opacity: 0.82,
    },

    searchBarWrapper: {
      paddingBottom: 10,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: INBOX_GLASS.searchRadius,
      borderWidth: 1,
      borderColor: glass.border,
      paddingHorizontal: 14,
      height: 48,
      overflow: 'hidden',
      backgroundColor: 'transparent',
    },
    searchBarLight: {
      borderWidth: 1.5,
      borderColor: '#CBD5E1',
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.09,
      shadowRadius: 10,
      elevation: 3,
    },
    searchBarFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fillChip,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14.5,
      color: glass.textPrimary,
    },
    sectionHeaderLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.textSecondary,
      marginHorizontal: 4,
      marginBottom: 4,
      marginTop: 4,
    },

    listContent: {
      paddingHorizontal: 16,
      paddingTop: 4,
      gap: 10,
    },
    threadCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.fillChip,
      borderRadius: INBOX_GLASS.chipRadius,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderWidth: 1,
      borderColor: glass.border,
    },
    threadCardLight: {
      borderWidth: 1.5,
      borderColor: '#CBD5E1',
      shadowColor: '#1E293B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.09,
      shadowRadius: 12,
      elevation: 4,
    },
    threadCardPressed: {
      opacity: 0.88,
      backgroundColor: glass.fillChipPressed,
    },
    avatarCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: glass.avatar,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 14,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    groupAvatarCircle: {
      backgroundColor: glass.avatarGroup,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 26,
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 18,
      color: Colors.text.onBrand,
    },
    threadInfo: {
      flex: 1,
      justifyContent: 'center',
    },
    threadTitleRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    recipientName: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: glass.textPrimary,
      marginBottom: 3,
      flexShrink: 1,
    },
    lastMessageText: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: glass.textSecondary,
    },
    dateText: {
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: glass.textMuted,
      marginLeft: 8,
    },
    groupBadge: {
      backgroundColor: glass.badgeFill,
      borderRadius: 8,
      paddingHorizontal: 7,
      paddingVertical: 2,
      marginLeft: 6,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    groupBadgeLight: {
      borderColor: '#FDE68A',
    },
    groupBadgeText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
      color: glass.textPrimary,
    },
    groupBadgeTextLight: {
      color: '#92400E',
    },

    searchResultCard: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.fillChip,
      borderRadius: INBOX_GLASS.chipRadius,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: glass.border,
      marginBottom: 8,
    },
    searchUserMeta: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: glass.accent,
      marginTop: 2,
    },
    chatActionBtn: {
      padding: 6,
    },

    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 32,
      marginTop: 40,
    },
    emptyHeaderBox: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 28,
      paddingVertical: 20,
    },
    emptyIcon: {
      marginBottom: 10,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 19,
      color: glass.textPrimary,
      marginBottom: 6,
    },
    emptySubtitle: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: glass.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
    emptyText: {
      fontFamily: Typography.medium,
      fontSize: 14,
      color: glass.textMuted,
      textAlign: 'center',
    },
  });
}
