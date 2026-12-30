import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useEffectEvent, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useAppAlert } from "@/components/ui";
import { type ColorTokens, withAlpha } from "@/constants/colors";
import { CenteredDialog } from "@/constants/theme";
import { Typography } from "@/constants/fonts";
import { hasAnyRole, useAuthSession } from "@/features/auth";
import { useChatActions } from "@/features/chat";
import { useConnectActions } from "@/features/connect/hooks/use-connect-actions";
import { useClubDetails } from "@/features/connect/hooks/use-connect-feed";
import {
  clubAchievementFormSchema,
  clubPostFormSchema,
} from "@/features/connect/schemas/connect.schema";
import type {
  CampusClub,
  ClubAchievement,
  ClubMember,
  ClubPost,
} from "@/features/connect/types/connect.types";
import {
  sampleClubAchievements,
  sampleClubPosts,
} from "@/features/connect/utils/club-showcase";
import { errorMessage } from "@/lib/api/error-message";
import { firstIssueMessage } from "@/lib/validation/field-errors";
import { useAppTheme } from "@/theme/app-theme";

type ClubProfileModalProps = {
  onClose: () => void;
  club: CampusClub;
  onClubUpdated?: (updatedClub: CampusClub) => void;
  onClubDeleted?: (clubId: string) => void;
};

type ChannelTab = "OVERVIEW" | "FEED" | "ACHIEVEMENTS" | "ROSTER";
type RosterFilter = "ALL" | "LEADS" | "MEMBERS";

const DEFAULT_ACHIEVEMENT_BADGE = "1st Place 🏆";
const FALLBACK_ACHIEVEMENT_BADGE = "Winner 🏆";
const FALLBACK_ACHIEVEMENT_DESCRIPTION =
  "Collegiate honor awarded to club members for outstanding performance.";
const DEFAULT_VENUE = "Campus Activity Hub";
const POST_INPUT_HEIGHT = 90;
const ACHIEVEMENT_INPUT_HEIGHT = 80;
const SCROLL_BOTTOM_PADDING = 80;

export function ClubProfileModal({
  onClose,
  club: initialClub,
  onClubUpdated,
  onClubDeleted,
}: ClubProfileModalProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === "dark";
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuthSession();
  const { showAlert } = useAppAlert();
  const { startDirect } = useChatActions();
  const { toggleJoinClub, deleteClub } = useConnectActions();

  const isAdmin = hasAnyRole(user?.role, ["admin", "superadmin"]);
  const [confirmingDeleteClub, setConfirmingDeleteClub] = useState(false);
  const [deleteClubError, setDeleteClubError] = useState<string | null>(null);

  const details = useClubDetails(initialClub.id);
  const club = details.data ?? initialClub;
  const joining = toggleJoinClub.isPending;

  const [activeTab, setActiveTab] = useState<ChannelTab>("OVERVIEW");
  const [searchMemberQuery, setSearchMemberQuery] = useState("");
  const [filterRole, setFilterRole] = useState<RosterFilter>("ALL");
  const [messagingUserId, setMessagingUserId] = useState<string | null>(null);

  const [showCreatePostModal, setShowCreatePostModal] = useState(false);
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostTitle, setNewPostTitle] = useState("");
  const [postError, setPostError] = useState<string | null>(null);
  const [customPosts, setCustomPosts] = useState<ClubPost[]>([]);

  const [showAddAchievementModal, setShowAddAchievementModal] = useState(false);
  const [achieveTitle, setAchieveTitle] = useState("");
  const [achieveDesc, setAchieveDesc] = useState("");
  const [achieveBadge, setAchieveBadge] = useState(DEFAULT_ACHIEVEMENT_BADGE);
  const [achievementError, setAchievementError] = useState<string | null>(null);
  const [customAchievements, setCustomAchievements] = useState<
    ClubAchievement[]
  >([]);

  const notifyClubUpdated = useEffectEvent((updated: CampusClub) =>
    onClubUpdated?.(updated),
  );
  useEffect(() => {
    if (details.data) notifyClubUpdated(details.data);
  }, [details.data]);

  const allPosts = [...customPosts, ...sampleClubPosts(club)];
  const recordedAchievements = club.achievements ?? [];
  const allAchievements = [
    ...customAchievements,
    ...(recordedAchievements.length > 0
      ? recordedAchievements
      : sampleClubAchievements(club)),
  ];

  const handleToggleJoin = async () => {
    if (joining) return;
    try {
      const updated = await toggleJoinClub.mutate(club.id);
      details.setData(updated);
      onClubUpdated?.(updated);
    } catch (err) {
      showAlert(
        "Club Membership",
        errorMessage(
          err,
          "Could not update club membership. Please try again.",
        ),
        "error",
      );
    }
  };

  const handleShareClub = async () => {
    try {
      await Share.share({
        title: club.name,
        message: `Check out ${club.name} (${club.category}) on Supercampus!\n\n${club.description}\n\nMembers: ${club.memberCount} | Venue: ${club.roomOrVenue || DEFAULT_VENUE}\n\nExplore achievements and announcements on Supercampus!`,
      });
    } catch {
      // The share sheet rejects when dismissed; nothing to report.
    }
  };

  const openMessages = () => {
    onClose();
    router.push("/messages");
  };

  const handleMessageMember = async (member: ClubMember) => {
    setMessagingUserId(member.userId);
    try {
      const thread = await startDirect.mutate(member.userId);
      onClose();
      router.push({
        pathname: "/messages",
        params: { threadId: thread.id, recipientName: member.fullName },
      });
    } catch {
      openMessages();
    } finally {
      setMessagingUserId(null);
    }
  };

  const handleCreatePost = () => {
    const parsed = clubPostFormSchema.safeParse({ content: newPostContent });
    if (!parsed.success) {
      setPostError(firstIssueMessage(parsed.error));
      return;
    }
    setPostError(null);
    setCustomPosts((prev) => [
      {
        id: `post-cust-${Date.now()}`,
        clubId: club.id,
        clubName: club.name,
        title: newPostTitle.trim() || undefined,
        content: parsed.data.content,
        likes: 1,
        isLiked: true,
        commentsCount: 0,
        createdAt: "Just now",
      },
      ...prev,
    ]);
    setNewPostContent("");
    setNewPostTitle("");
    setShowCreatePostModal(false);
    showAlert(
      "Published 🎉",
      "Update published to your club channel feed.",
      "success",
    );
  };

  const handleAddAchievement = () => {
    const parsed = clubAchievementFormSchema.safeParse({ title: achieveTitle });
    if (!parsed.success) {
      setAchievementError(firstIssueMessage(parsed.error));
      return;
    }
    setAchievementError(null);
    setCustomAchievements((prev) => [
      {
        id: `ach-cust-${Date.now()}`,
        clubId: club.id,
        title: parsed.data.title,
        description: achieveDesc.trim() || FALLBACK_ACHIEVEMENT_DESCRIPTION,
        badgeText: achieveBadge.trim() || FALLBACK_ACHIEVEMENT_BADGE,
        date: "Recent",
      },
      ...prev,
    ]);
    setAchieveTitle("");
    setAchieveDesc("");
    setShowAddAchievementModal(false);
    showAlert(
      "Achievement Added 🏆",
      "Milestone showcase is now live on the club channel.",
      "success",
    );
  };

  const memberQuery = searchMemberQuery.toLowerCase().trim();
  const filteredMembers = (club.members ?? []).filter((member) => {
    const matchesQuery =
      !memberQuery ||
      [member.fullName, member.clubRole, member.department, member.usn].some(
        (field) => field?.toLowerCase().includes(memberQuery),
      );
    if (!matchesQuery) return false;
    if (filterRole === "LEADS") return member.isLead;
    if (filterRole === "MEMBERS") return !member.isLead;
    return true;
  });

  const styles = useMemo(() => createStyles(Colors, isDark), [Colors, isDark]);

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.backdrop,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss club channel"
        />
        <View style={styles.modalRoot}>
          {/* Top Header Bar */}
        <View style={styles.headerBar}>
          <Pressable
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.iconButtonPressed,
            ]}
            onPress={onClose}
          >
            <Ionicons name="close" size={24} color={Colors.text.primary} />
          </Pressable>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {club.name} Channel
          </Text>
          <View style={styles.headerRightActions}>
            {isAdmin ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Delete club"
                style={({ pressed }) => [
                  styles.iconButton,
                  pressed && styles.iconButtonPressed,
                ]}
                onPress={() => {
                  setDeleteClubError(null);
                  setConfirmingDeleteClub((prev) => !prev);
                }}
              >
                <Ionicons
                  name="trash-outline"
                  size={20}
                  color={Colors.status.error}
                />
              </Pressable>
            ) : null}
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.iconButtonPressed,
              ]}
              onPress={handleShareClub}
            >
              <Ionicons
                name="share-social-outline"
                size={22}
                color={Colors.primary.main}
              />
            </Pressable>
          </View>
        </View>

        {isAdmin && confirmingDeleteClub ? (
          <View style={styles.deleteClubBanner}>
            <Text style={styles.deleteClubBannerTitle}>
              Delete &ldquo;{club.name}&rdquo;?
            </Text>
            <Text style={styles.deleteClubBannerBody}>
              This removes the club from active campus clubs for all students.
            </Text>
            {deleteClubError ? (
              <Text style={styles.deleteClubError}>{deleteClubError}</Text>
            ) : null}
            <View style={styles.deleteClubActions}>
              <Pressable
                accessibilityRole="button"
                disabled={deleteClub.isPending}
                onPress={() => {
                  setConfirmingDeleteClub(false);
                  setDeleteClubError(null);
                }}
                style={styles.deleteClubCancelBtn}
              >
                <Text style={styles.deleteClubCancelText}>Cancel</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={deleteClub.isPending}
                onPress={async () => {
                  try {
                    setDeleteClubError(null);
                    await deleteClub.mutate(club.id);
                    setConfirmingDeleteClub(false);
                    onClubDeleted?.(club.id);
                    onClose();
                  } catch (err) {
                    setDeleteClubError(
                      errorMessage(err, "Could not delete club. Please try again."),
                    );
                  }
                }}
                style={styles.deleteClubConfirmBtn}
              >
                {deleteClub.isPending ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.deleteClubConfirmText}>Delete Club</Text>
                )}
              </Pressable>
            </View>
          </View>
        ) : null}

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero Banner Card */}
          <View style={styles.heroCard}>
            <View style={styles.heroHeaderRow}>
              <View style={styles.clubIconContainer}>
                <Ionicons name="shield-checkmark" size={32} color="#38BDF8" />
              </View>
              <View style={styles.heroBadgesCol}>
                <View style={styles.categoryBadge}>
                  <Text style={styles.categoryBadgeText}>{club.category}</Text>
                </View>
                <View style={styles.activePill}>
                  <View style={styles.activeDot} />
                  <Text style={styles.activePillText}>
                    {club.status || "Verified Club"}
                  </Text>
                </View>
              </View>
            </View>

            <Text style={styles.clubTitle}>{club.name}</Text>
            <Text style={styles.clubSubtitle} numberOfLines={2}>
              Official Collegiate Organization · NMIT Campus
            </Text>

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="people-outline" size={15} color="#38BDF8" />
                <Text style={styles.statText}>{club.memberCount} Members</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="trophy-outline" size={15} color="#FBBF24" />
                <Text style={styles.statText}>
                  {allAchievements.length} Achievements
                </Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="newspaper-outline" size={15} color="#A78BFA" />
                <Text style={styles.statText}>{allPosts.length} Updates</Text>
              </View>
            </View>

            {/* Join / Following Button */}
            <Pressable
              onPress={handleToggleJoin}
              disabled={joining}
              style={[
                styles.joinBtn,
                club.isJoined ? styles.joinedBtn : styles.unjoinedBtn,
              ]}
            >
              {joining ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons
                    name={
                      club.isJoined ? "checkmark-circle" : "person-add-outline"
                    }
                    size={16}
                    color="#FFFFFF"
                    style={{ marginRight: 6 }}
                  />
                  <Text style={styles.joinBtnText}>
                    {club.isJoined ? "Joined Member" : "Join Club Channel"}
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {/* 4-Tab Channel Segment Navigation */}
          <View style={styles.channelTabsRow}>
            <Pressable
              onPress={() => setActiveTab("OVERVIEW")}
              style={[
                styles.channelTabPill,
                activeTab === "OVERVIEW" && styles.channelTabPillActive,
              ]}
            >
              <Text
                style={[
                  styles.channelTabText,
                  activeTab === "OVERVIEW" && styles.channelTabTextActive,
                ]}
              >
                Overview
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab("FEED")}
              style={[
                styles.channelTabPill,
                activeTab === "FEED" && styles.channelTabPillActive,
              ]}
            >
              <Text
                style={[
                  styles.channelTabText,
                  activeTab === "FEED" && styles.channelTabTextActive,
                ]}
              >
                Feed ({allPosts.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab("ACHIEVEMENTS")}
              style={[
                styles.channelTabPill,
                activeTab === "ACHIEVEMENTS" && styles.channelTabPillActive,
              ]}
            >
              <Text
                style={[
                  styles.channelTabText,
                  activeTab === "ACHIEVEMENTS" && styles.channelTabTextActive,
                ]}
              >
                Achievements ({allAchievements.length})
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setActiveTab("ROSTER")}
              style={[
                styles.channelTabPill,
                activeTab === "ROSTER" && styles.channelTabPillActive,
              ]}
            >
              <Text
                style={[
                  styles.channelTabText,
                  activeTab === "ROSTER" && styles.channelTabTextActive,
                ]}
              >
                Members ({club.members?.length || club.memberCount})
              </Text>
            </Pressable>
          </View>

          {/* TAB 1: OVERVIEW */}
          {activeTab === "OVERVIEW" && (
            <View>
              {/* Quick Info Grid */}
              <View style={styles.infoGrid}>
                <View style={styles.infoGridCard}>
                  <View style={styles.infoIconWrap}>
                    <Ionicons name="time-outline" size={18} color="#38BDF8" />
                  </View>
                  <Text style={styles.infoLabel}>Meeting Schedule</Text>
                  <Text style={styles.infoValue}>
                    {club.meetingSchedule || "Weekly sessions in activity hall"}
                  </Text>
                </View>

                <View style={styles.infoGridCard}>
                  <View
                    style={[
                      styles.infoIconWrap,
                      { backgroundColor: withAlpha(Colors.accent.sky, 0.15) },
                    ]}
                  >
                    <Ionicons
                      name="business-outline"
                      size={18}
                      color="#38BDF8"
                    />
                  </View>
                  <Text style={styles.infoLabel}>Room / Venue</Text>
                  <Text style={styles.infoValue}>
                    {club.roomOrVenue || DEFAULT_VENUE}
                  </Text>
                </View>
              </View>

              {/* About Club Section */}
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>About the Club</Text>
                <Text style={styles.descriptionText}>{club.description}</Text>
              </View>

              {/* Detailed Overview Section */}
              {club.overview ? (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>
                    Detailed Overview & Mission
                  </Text>
                  <Text style={styles.descriptionText}>{club.overview}</Text>
                </View>
              ) : null}

              {/* Lead Coordinator */}
              {club.leadName ? (
                <View style={styles.leadCard}>
                  <View style={styles.leadAvatar}>
                    <Text style={styles.leadAvatarText}>
                      {club.leadName.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.leadInfo}>
                    <Text style={styles.leadRoleBadge}>Lead Coordinator</Text>
                    <Text style={styles.leadNameText}>{club.leadName}</Text>
                    {club.contactEmail ? (
                      <Text style={styles.leadContactText}>
                        {club.contactEmail}
                      </Text>
                    ) : null}
                  </View>
                  <Pressable
                    style={styles.leadMessageBtn}
                    onPress={() => {
                      if (club.leadUserId) {
                        handleMessageMember({
                          userId: club.leadUserId,
                          fullName: club.leadName || "Lead",
                          clubRole: "Lead Coordinator",
                          department: "Leadership",
                          initials: club.leadName?.charAt(0) || "L",
                          isLead: true,
                        });
                      } else {
                        openMessages();
                      }
                    }}
                  >
                    <Ionicons
                      name="chatbubble-ellipses-outline"
                      size={16}
                      color="#FFFFFF"
                    />
                    <Text style={styles.leadMessageBtnText}>Chat</Text>
                  </Pressable>
                </View>
              ) : null}
            </View>
          )}

          {/* TAB 2: CHANNEL POSTS FEED */}
          {activeTab === "FEED" && (
            <View style={styles.feedTabContainer}>
              <Pressable
                onPress={() => setShowCreatePostModal(true)}
                style={styles.createPostActionBtn}
              >
                <Ionicons name="add-circle" size={18} color="#38BDF8" />
                <Text style={styles.createPostActionText}>
                  Post an Update to Club Channel
                </Text>
              </Pressable>

              {allPosts.map((post) => (
                <View key={post.id} style={styles.channelPostCard}>
                  <View style={styles.postHeaderRow}>
                    <View style={styles.postAvatarCircle}>
                      <Text style={styles.postAvatarText}>
                        {club.name.charAt(0)}
                      </Text>
                    </View>
                    <View style={styles.postHeaderInfo}>
                      <Text style={styles.postClubName}>{club.name}</Text>
                      <Text style={styles.postDateText}>
                        {post.createdAt} · Official Post
                      </Text>
                    </View>
                  </View>

                  {post.title ? (
                    <Text style={styles.postTitleText}>{post.title}</Text>
                  ) : null}
                  <Text style={styles.postContentText}>{post.content}</Text>

                  {/* Likes and interaction footer */}
                  <View style={styles.postFooterRow}>
                    <View style={styles.postFooterLeft}>
                      <Ionicons name="heart" size={16} color="#EC4899" />
                      <Text style={styles.postLikesText}>
                        {post.likes} likes
                      </Text>
                    </View>
                    <View style={styles.postFooterRight}>
                      <Ionicons
                        name="chatbubble-outline"
                        size={15}
                        color="#94A3B8"
                      />
                      <Text style={styles.postCommentsText}>
                        {post.commentsCount} comments
                      </Text>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* TAB 3: ACHIEVEMENTS & TROPHIES */}
          {activeTab === "ACHIEVEMENTS" && (
            <View style={styles.achievementsTabContainer}>
              <Pressable
                onPress={() => setShowAddAchievementModal(true)}
                style={styles.createPostActionBtn}
              >
                <Ionicons name="trophy" size={17} color="#FBBF24" />
                <Text
                  style={[styles.createPostActionText, { color: "#FBBF24" }]}
                >
                  Add Milestone / Award
                </Text>
              </Pressable>

              {allAchievements.map((ach) => (
                <View key={ach.id} style={styles.achievementCard}>
                  <View style={styles.achievementBadgePill}>
                    <Ionicons name="ribbon" size={15} color="#F59E0B" />
                    <Text style={styles.achievementBadgeText}>
                      {ach.badgeText}
                    </Text>
                  </View>
                  <Text style={styles.achievementTitle}>{ach.title}</Text>
                  <Text style={styles.achievementDesc}>{ach.description}</Text>
                  <Text style={styles.achievementDate}>
                    Achieved: {ach.date}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* TAB 4: MEMBERS & LEADS ROSTER */}
          {activeTab === "ROSTER" && (
            <View style={styles.rosterTabContainer}>
              {/* Member Search Bar */}
              <View style={styles.searchBarWrap}>
                <Ionicons
                  name="search"
                  size={16}
                  color={Colors.text.secondary}
                />
                <TextInput
                  value={searchMemberQuery}
                  onChangeText={setSearchMemberQuery}
                  placeholder="Search members by name, USN, or role..."
                  placeholderTextColor={
                    isDark ? "#64748B" : Colors.text.secondary
                  }
                  style={styles.searchBarInput}
                  autoCorrect={false}
                />
              </View>

              {/* Filter Pills */}
              <View style={styles.filterRow}>
                <Pressable
                  onPress={() => setFilterRole("ALL")}
                  style={[
                    styles.filterPill,
                    filterRole === "ALL" && styles.filterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      filterRole === "ALL" && styles.filterPillTextActive,
                    ]}
                  >
                    All ({club.members?.length || 0})
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setFilterRole("LEADS")}
                  style={[
                    styles.filterPill,
                    filterRole === "LEADS" && styles.filterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      filterRole === "LEADS" && styles.filterPillTextActive,
                    ]}
                  >
                    Leads
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => setFilterRole("MEMBERS")}
                  style={[
                    styles.filterPill,
                    filterRole === "MEMBERS" && styles.filterPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      filterRole === "MEMBERS" && styles.filterPillTextActive,
                    ]}
                  >
                    Members
                  </Text>
                </Pressable>
              </View>

              {filteredMembers.map((m) => (
                <View key={m.userId} style={styles.memberRowCard}>
                  <View style={styles.memberAvatarCircle}>
                    <Text style={styles.memberAvatarInitial}>
                      {m.initials || m.fullName.charAt(0)}
                    </Text>
                  </View>
                  <View style={styles.memberInfoCol}>
                    <View style={styles.memberNameRow}>
                      <Text style={styles.memberFullName}>{m.fullName}</Text>
                      {m.isLead && (
                        <View style={styles.leadTag}>
                          <Text style={styles.leadTagText}>LEAD</Text>
                        </View>
                      )}
                    </View>
                    <Text style={styles.memberSubText}>
                      {m.clubRole} · {m.department || "NMIT"}{" "}
                      {m.usn ? `(${m.usn})` : ""}
                    </Text>
                  </View>
                  <Pressable
                    disabled={messagingUserId === m.userId}
                    onPress={() => handleMessageMember(m)}
                    style={styles.memberChatBtn}
                  >
                    {messagingUserId === m.userId ? (
                      <ActivityIndicator size="small" color="#38BDF8" />
                    ) : (
                      <Ionicons
                        name="chatbubble-outline"
                        size={16}
                        color="#38BDF8"
                      />
                    )}
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </ScrollView>

        {/* Modal: Create Post to Club Channel */}
        {showCreatePostModal && (
          <Modal
            visible
            transparent
            animationType="fade"
            onRequestClose={() => setShowCreatePostModal(false)}
          >
            <Pressable
              style={styles.creationModalBackdrop}
              onPress={() => setShowCreatePostModal(false)}
            >
              <View style={styles.creationCard}>
                <Text style={styles.creationTitle}>
                  Share to {club.name} Channel
                </Text>
                <TextInput
                  value={newPostTitle}
                  onChangeText={setNewPostTitle}
                  placeholder="Announcement Title (optional)"
                  placeholderTextColor="#64748B"
                  style={styles.creationInput}
                />
                <TextInput
                  value={newPostContent}
                  onChangeText={setNewPostContent}
                  placeholder="What did your club accomplish or organize? Share with campus members..."
                  placeholderTextColor="#64748B"
                  multiline
                  numberOfLines={4}
                  style={[
                    styles.creationInput,
                    styles.multilineInput,
                    { height: POST_INPUT_HEIGHT },
                  ]}
                />
                {postError ? (
                  <Text style={styles.inlineError}>{postError}</Text>
                ) : null}
                <View style={styles.creationActionsRow}>
                  <Pressable
                    onPress={() => setShowCreatePostModal(false)}
                    style={styles.creationCancelBtn}
                  >
                    <Text style={styles.creationCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleCreatePost}
                    style={styles.creationSubmitBtn}
                  >
                    <Text style={styles.creationSubmitText}>Publish Post</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </Modal>
        )}

        {/* Modal: Add Milestone / Achievement */}
        {showAddAchievementModal && (
          <Modal
            visible
            transparent
            animationType="fade"
            onRequestClose={() => setShowAddAchievementModal(false)}
          >
            <Pressable
              style={styles.creationModalBackdrop}
              onPress={() => setShowAddAchievementModal(false)}
            >
              <View style={styles.creationCard}>
                <Text style={styles.creationTitle}>
                  Add Club Milestone or Award 🏆
                </Text>
                <TextInput
                  value={achieveTitle}
                  onChangeText={setAchieveTitle}
                  placeholder="e.g. 1st Place at National Smart India Hackathon"
                  placeholderTextColor="#64748B"
                  style={styles.creationInput}
                />
                {achievementError ? (
                  <Text style={styles.inlineError}>{achievementError}</Text>
                ) : null}
                <TextInput
                  value={achieveBadge}
                  onChangeText={setAchieveBadge}
                  placeholder="Badge text (e.g. Gold Trophy 🏆, Runner Up 🥈)"
                  placeholderTextColor="#64748B"
                  style={styles.creationInput}
                />
                <TextInput
                  value={achieveDesc}
                  onChangeText={setAchieveDesc}
                  placeholder="Brief description of the achievement and participants..."
                  placeholderTextColor="#64748B"
                  multiline
                  numberOfLines={3}
                  style={[
                    styles.creationInput,
                    styles.multilineInput,
                    { height: ACHIEVEMENT_INPUT_HEIGHT },
                  ]}
                />
                <View style={styles.creationActionsRow}>
                  <Pressable
                    onPress={() => setShowAddAchievementModal(false)}
                    style={styles.creationCancelBtn}
                  >
                    <Text style={styles.creationCancelText}>Cancel</Text>
                  </Pressable>
                  <Pressable
                    onPress={handleAddAchievement}
                    style={styles.creationSubmitBtn}
                  >
                    <Text style={styles.creationSubmitText}>Add Milestone</Text>
                  </Pressable>
                </View>
              </View>
            </Pressable>
          </Modal>
        )}
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens, isDark: boolean) {
  return StyleSheet.create({
    multilineInput: {
      textAlignVertical: "top",
    },
    inlineError: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.status.error,
      marginTop: -4,
      marginBottom: 8,
    },
    backdrop: {
      flex: 1,
      backgroundColor: Colors.campusGlass.modalBackdrop,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: CenteredDialog.screenInset,
    },
    modalRoot: {
      width: "100%",
      maxWidth: 420,
      maxHeight: CenteredDialog.maxHeight,
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: Colors.campusGlass.modalBorder,
      overflow: "hidden",
      boxShadow: Colors.campusGlass.shadowModal,
    },
    headerBar: {
      height: 54,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 16,
      borderBottomWidth: 1,
      borderBottomColor: Colors.campusGlass.cardBorder,
    },
    iconButton: {
      padding: 6,
    },
    iconButtonPressed: {
      opacity: 0.7,
    },
    headerTitle: {
      flex: 1,
      textAlign: "center",
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: "700",
      color: Colors.text.primary,
    },
    headerRightActions: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    deleteClubBanner: {
      marginHorizontal: 16,
      marginTop: 12,
      padding: 14,
      borderRadius: 14,
      backgroundColor: withAlpha(Colors.status.error, 0.1),
      borderWidth: 1,
      borderColor: withAlpha(Colors.status.error, 0.35),
      gap: 8,
    },
    deleteClubBannerTitle: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: "700",
      color: Colors.text.primary,
    },
    deleteClubBannerBody: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.text.secondary,
    },
    deleteClubError: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.status.error,
    },
    deleteClubActions: {
      flexDirection: "row",
      gap: 10,
      marginTop: 4,
    },
    deleteClubCancelBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: Colors.background.surface,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    deleteClubCancelText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.primary,
    },
    deleteClubConfirmBtn: {
      flex: 1,
      paddingVertical: 9,
      borderRadius: 10,
      alignItems: "center",
      backgroundColor: Colors.status.error,
    },
    deleteClubConfirmText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: "#FFFFFF",
    },
    scrollArea: {
      flexShrink: 1,
    },
    scrollContent: {
      padding: 16,
    },
    heroCard: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 20,
      padding: 18,
      borderWidth: isDark ? 1.2 : 1.5,
      borderColor: isDark ? Colors.campusGlass.cardBorder : "#CBD5E1",
      marginBottom: 16,
      ...(!isDark
        ? {
            shadowColor: "#1E293B",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.08,
            shadowRadius: 10,
            elevation: 3,
          }
        : {}),
    },
    heroHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 12,
    },
    clubIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: isDark ? "#082F49" : "#E0F2FE",
      alignItems: "center",
      justifyContent: "center",
    },
    heroBadgesCol: {
      alignItems: "flex-end",
      gap: 4,
    },
    categoryBadge: {
      backgroundColor: Colors.background.input,
      paddingHorizontal: 8,
      paddingVertical: 3,
      borderRadius: 8,
    },
    categoryBadgeText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: "#38BDF8",
      fontWeight: "700",
    },
    activePill: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    activeDot: {
      width: 6,
      height: 6,
      borderRadius: 3,
      backgroundColor: "#10B981",
    },
    activePillText: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: "#10B981",
    },
    clubTitle: {
      fontFamily: Typography.bold,
      fontSize: 22,
      fontWeight: "800",
      color: Colors.text.primary,
      marginBottom: 2,
    },
    clubSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12.5,
      color: Colors.text.secondary,
      marginBottom: 14,
    },
    statsRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      marginBottom: 14,
    },
    statItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    statText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.text.primary,
      fontWeight: "600",
    },
    joinBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      height: 44,
      borderRadius: 12,
      marginTop: 4,
    },
    unjoinedBtn: {
      backgroundColor: "#2563EB",
    },
    joinedBtn: {
      backgroundColor: "#10B981",
    },
    joinBtnText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: "#FFFFFF",
      fontWeight: "700",
    },
    channelTabsRow: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-between",
      rowGap: 10,
      marginBottom: 16,
    },
    channelTabPill: {
      width: "48.5%",
      paddingVertical: 11,
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: isDark ? Colors.background.pillInactive : "#FFFFFF",
      borderWidth: isDark ? 1 : 1.5,
      borderColor: isDark ? Colors.campusGlass.cardBorder : "#CBD5E1",
      alignItems: "center",
      justifyContent: "center",
      ...(!isDark
        ? {
            shadowColor: "#1E293B",
            shadowOffset: { width: 0, height: 3 },
            shadowOpacity: 0.07,
            shadowRadius: 8,
            elevation: 2,
          }
        : {}),
    },
    channelTabPillActive: {
      backgroundColor: isDark ? "#2563EB" : "#313491",
      borderColor: isDark ? "#38BDF8" : "#313491",
    },
    channelTabText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: isDark ? "#94A3B8" : "#64748B",
      fontWeight: "600",
    },
    channelTabTextActive: {
      color: "#FFFFFF",
      fontWeight: "700",
    },
    infoGrid: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 16,
    },
    infoGridCard: {
      flex: 1,
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
    },
    infoIconWrap: {
      width: 32,
      height: 32,
      borderRadius: 8,
      backgroundColor: withAlpha(Colors.accent.sky, 0.15),
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 6,
    },
    infoLabel: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    infoValue: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: Colors.text.primary,
      fontWeight: "600",
      marginTop: 2,
    },
    sectionContainer: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
      marginBottom: 16,
    },
    sectionTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: "700",
      color: Colors.text.primary,
      marginBottom: 8,
    },
    descriptionText: {
      fontFamily: Typography.regular,
      fontSize: 13.5,
      lineHeight: 20,
      color: isDark ? "#CBD5E1" : "#334155",
    },
    leadCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 14,
      padding: 14,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
      gap: 12,
    },
    leadAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: "#2563EB",
      alignItems: "center",
      justifyContent: "center",
    },
    leadAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: "#FFFFFF",
      fontWeight: "700",
    },
    leadInfo: {
      flex: 1,
    },
    leadRoleBadge: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: "#38BDF8",
      fontWeight: "700",
    },
    leadNameText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      fontWeight: "700",
      color: Colors.text.primary,
      marginTop: 2,
    },
    leadContactText: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    leadMessageBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
      backgroundColor: "#2563EB",
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 10,
    },
    leadMessageBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: "#FFFFFF",
      fontWeight: "600",
    },
    feedTabContainer: {
      gap: 12,
    },
    createPostActionBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: Colors.campusGlass.cardFill,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
      paddingVertical: 12,
      borderRadius: 14,
      marginBottom: 6,
    },
    createPostActionText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: "#38BDF8",
      fontWeight: "600",
    },
    channelPostCard: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
      padding: 16,
    },
    postHeaderRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 10,
    },
    postAvatarCircle: {
      width: 34,
      height: 34,
      borderRadius: 17,
      backgroundColor: "#2563EB",
      alignItems: "center",
      justifyContent: "center",
    },
    postAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: "#FFFFFF",
      fontWeight: "700",
    },
    postHeaderInfo: {
      flex: 1,
    },
    postClubName: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: "700",
      color: Colors.text.primary,
    },
    postDateText: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    postTitleText: {
      fontFamily: Typography.bold,
      fontSize: 14.5,
      fontWeight: "700",
      color: Colors.text.primary,
      marginBottom: 6,
    },
    postContentText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      lineHeight: 19,
      color: isDark ? "#CBD5E1" : "#334155",
      marginBottom: 12,
    },
    postFooterRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: Colors.campusGlass.cardBorder,
    },
    postFooterLeft: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    postLikesText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: "#EC4899",
      fontWeight: "700",
    },
    postFooterRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 5,
    },
    postCommentsText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    achievementsTabContainer: {
      gap: 12,
    },
    achievementCard: {
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 16,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
      padding: 16,
    },
    achievementBadgePill: {
      flexDirection: "row",
      alignItems: "center",
      alignSelf: "flex-start",
      gap: 6,
      backgroundColor: "rgba(245, 158, 11, 0.15)",
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 8,
      marginBottom: 8,
    },
    achievementBadgeText: {
      fontFamily: Typography.bold,
      fontSize: 11,
      color: "#F59E0B",
      fontWeight: "700",
    },
    achievementTitle: {
      fontFamily: Typography.bold,
      fontSize: 15,
      fontWeight: "700",
      color: Colors.text.primary,
      marginBottom: 4,
    },
    achievementDesc: {
      fontFamily: Typography.regular,
      fontSize: 13,
      lineHeight: 19,
      color: isDark ? "#CBD5E1" : "#475569",
      marginBottom: 8,
    },
    achievementDate: {
      fontFamily: Typography.medium,
      fontSize: 11,
      color: Colors.text.secondary,
    },
    rosterTabContainer: {
      gap: 10,
    },
    searchBarWrap: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      paddingHorizontal: 12,
      height: 42,
      gap: 8,
      marginBottom: 10,
    },
    searchBarInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.primary,
    },
    filterRow: {
      flexDirection: "row",
      gap: 8,
      marginBottom: 10,
    },
    filterPill: {
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: 14,
      backgroundColor: Colors.background.pillInactive,
    },
    filterPillActive: {
      backgroundColor: "#2563EB",
    },
    filterPillText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: Colors.text.secondary,
    },
    filterPillTextActive: {
      color: "#FFFFFF",
      fontWeight: "700",
    },
    memberRowCard: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: Colors.campusGlass.cardFill,
      borderRadius: 14,
      padding: 12,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      gap: 10,
    },
    memberAvatarCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: "#2563EB",
      alignItems: "center",
      justifyContent: "center",
    },
    memberAvatarInitial: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: "#FFFFFF",
    },
    memberInfoCol: {
      flex: 1,
    },
    memberNameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 6,
    },
    memberFullName: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: "700",
      color: Colors.text.primary,
    },
    leadTag: {
      backgroundColor: "rgba(56, 189, 248, 0.2)",
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
    },
    leadTagText: {
      fontFamily: Typography.bold,
      fontSize: 9.5,
      color: "#38BDF8",
      fontWeight: "800",
    },
    memberSubText: {
      fontFamily: Typography.regular,
      fontSize: 11.5,
      color: Colors.text.secondary,
      marginTop: 2,
    },
    memberChatBtn: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: isDark
        ? "rgba(56, 189, 248, 0.12)"
        : "rgba(37, 99, 235, 0.08)",
    },
    creationModalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.75)",
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 20,
    },
    creationCard: {
      width: "100%",
      maxWidth: 380,
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 20,
      padding: 20,
      borderWidth: 1.2,
      borderColor: Colors.campusGlass.cardBorder,
    },
    creationTitle: {
      fontFamily: Typography.bold,
      fontSize: 16,
      fontWeight: "700",
      color: Colors.text.primary,
      marginBottom: 14,
      textAlign: "center",
    },
    creationInput: {
      backgroundColor: Colors.background.input,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: Colors.campusGlass.cardBorder,
      paddingHorizontal: 12,
      height: 44,
      fontFamily: Typography.regular,
      fontSize: 13.5,
      color: Colors.text.primary,
      marginBottom: 12,
    },
    creationActionsRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: 12,
      marginTop: 6,
    },
    creationCancelBtn: {
      paddingHorizontal: 14,
      paddingVertical: 10,
    },
    creationCancelText: {
      fontFamily: Typography.medium,
      fontSize: 13.5,
      color: Colors.text.secondary,
    },
    creationSubmitBtn: {
      paddingHorizontal: 18,
      paddingVertical: 10,
      borderRadius: 10,
      backgroundColor: "#2563EB",
    },
    creationSubmitText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      fontWeight: "700",
      color: "#FFFFFF",
    },
  });
}
