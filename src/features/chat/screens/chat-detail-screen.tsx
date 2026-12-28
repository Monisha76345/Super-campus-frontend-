import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlowBackground, PostVideoPlayer, ReportContentModal, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthSession, useAuthedImageSource } from '@/features/auth';
import { ChatContactInfoModal } from '@/features/chat/components/chat-contact-info-modal';
import { MessageBubbleCaption } from '@/features/chat/components/message-bubble-caption';
import { MovingGlassBorder } from '@/features/chat/components/moving-glass-border';
import {
  CHAT_MEDIA_QUALITY,
  MAX_MESSAGE_LENGTH,
  MIN_GROUP_PARTICIPANTS,
  SCROLL_TO_END_DELAY_MS,
} from '@/features/chat/constants/chat.constants';
import {
  CHAT_COMPOSER,
  GROUP_NAME_MAX_LENGTH,
  INBOX_GLASS,
  INBOX_GRADIENT_LOCATIONS,
} from '@/features/chat/constants/inbox-glass.constants';
import { useChatActions } from '@/features/chat/hooks/use-chat-actions';
import { useKeyboardDockHeight } from '@/features/chat/hooks/use-keyboard-dock-height';
import { isLocalThreadId, useThreadMessages } from '@/features/chat/hooks/use-thread-messages';
import { useUserSearch } from '@/features/chat/hooks/use-user-search';
import type {
  ChatMediaType,
  ChatMessage,
  ChatThread,
  ParticipantSummary,
  SearchUser,
} from '@/features/chat/types/chat.types';
import { glassBlurIntensity } from '@/features/chat/utils/glass-blur';
import { useMediaUpload } from '@/hooks/use-media-upload';
import { errorMessage } from '@/lib/api/error-message';
import { isVideoUri, profilePhotoUri } from '@/lib/api/media-upload';
import { useAppTheme } from '@/theme/app-theme';

type ChatDetailScreenProps = {
  threadId: string;
  recipient: ParticipantSummary;
  isGroup?: boolean;
  groupName?: string | null;
  participantsCount?: number;
  initialDraft?: string;
  onBack: () => void;
  onUpdateGroup?: (updatedName: string, updatedCount: number) => void;
};

export function ChatDetailScreen({
  threadId: initialThreadId,
  recipient,
  isGroup = false,
  groupName,
  participantsCount,
  initialDraft,
  onBack,
  onUpdateGroup,
}: ChatDetailScreenProps) {
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const glass = Colors.chatGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const imageSource = useAuthedImageSource();
  const insets = useSafeAreaInsets();
  const { user } = useAuthSession();
  const { showAlert } = useAppAlert();
  const chatActions = useChatActions();
  const memberSearch = useUserSearch();
  const mediaUpload = useMediaUpload();
  const groupDetails = chatActions.loadThread;

  const [threadId, setThreadId] = useState(initialThreadId);
  const messagesResource = useThreadMessages(threadId);
  const [optimisticMessages, setOptimisticMessages] = useState<ChatMessage[]>([]);
  const messages = useMemo(
    () => [...(messagesResource.data ?? []), ...optimisticMessages],
    [messagesResource.data, optimisticMessages],
  );
  const loading = messagesResource.isLoading;
  const refreshing = messagesResource.isRefreshing;
  const [draft, setDraft] = useState(initialDraft || '');
  const [sending, setSending] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; type: ChatMediaType } | null>(null);
  const uploadingMedia = mediaUpload.upload.isPending;
  const flatListRef = useRef<FlatList>(null);

  // Group Info Modal & Edit states
  const [groupInfoVisible, setGroupInfoVisible] = useState(false);
  const [threadDetails, setThreadDetails] = useState<ChatThread | null>(null);
  const loadingDetails = groupDetails.isPending;
  const [contactInfoMember, setContactInfoMember] = useState<ParticipantSummary | null>(null);

  // Editing Group Name
  const [currentGroupName, setCurrentGroupName] = useState<string>(
    isGroup ? groupName || recipient.fullName : recipient.fullName,
  );
  const [isEditingName, setIsEditingName] = useState(false);
  const [editNameText, setEditNameText] = useState(currentGroupName);
  const [savingName, setSavingName] = useState(false);

  const [reportingMember, setReportingMember] = useState<ParticipantSummary | null>(null);

  // Add Members Modal
  const [addMembersModalVisible, setAddMembersModalVisible] = useState(false);
  const [directoryUsers, setDirectoryUsers] = useState<SearchUser[]>([]);
  const searchingMembers = memberSearch.isPending;
  const [memberSearchQuery, setMemberSearchQuery] = useState('');
  const [selectedUserIdsToAdd, setSelectedUserIdsToAdd] = useState<string[]>([]);
  const [addingMembers, setAddingMembers] = useState(false);
  const [removingUserId, setRemovingUserId] = useState<string | null>(null);

  const [screenHeight, setScreenHeight] = useState(0);
  const { dockHeight: androidKeyboardHeight, visible: keyboardOpen } = useKeyboardDockHeight(0, screenHeight);
  const composerBottomPadding =
    Platform.OS === 'android'
      ? keyboardOpen
        ? androidKeyboardHeight + CHAT_COMPOSER.openKeyboardBottomPadding
        : Math.max(insets.bottom, CHAT_COMPOSER.openKeyboardBottomPadding)
      : keyboardOpen
        ? CHAT_COMPOSER.openKeyboardBottomPadding
        : Math.max(insets.bottom, CHAT_COMPOSER.openKeyboardBottomPadding);

  const photoUri = !isGroup ? profilePhotoUri(recipient.photoKey ?? null) : null;
  const displayName = isGroup ? currentGroupName : recipient.fullName;
  const hasDraftContent = draft.trim().length > 0 || Boolean(selectedMedia);
  const blurIntensity = glassBlurIntensity();

  useEffect(() => {
    if (!keyboardOpen) return;
    const frame = requestAnimationFrame(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [keyboardOpen]);

  const loadMessages = (isManualRefresh = false) =>
    isManualRefresh ? messagesResource.refetch() : messagesResource.revalidate();

  const participantCount = (thread: ChatThread) => thread.participantsCount || thread.participants?.length || 0;

  const handleOpenHeaderInfo = async () => {
    if (!isGroup) {
      setContactInfoMember(recipient);
      return;
    }
    setGroupInfoVisible(true);
    try {
      const details = await groupDetails.mutate(threadId);
      setThreadDetails(details);
      if (details.name) {
        setCurrentGroupName(details.name);
        setEditNameText(details.name);
      }
    } catch {
      // Group info sheet still shows the members we already know about.
    }
  };

  const handleSaveGroupName = async () => {
    const trimmed = editNameText.trim();
    if (!trimmed) {
      showAlert('Invalid Name', 'Group name cannot be empty', 'warning');
      return;
    }
    setSavingName(true);
    try {
      const updated = await chatActions.updateGroup.mutate(threadId, { name: trimmed });
      setCurrentGroupName(trimmed);
      setThreadDetails(updated);
      setIsEditingName(false);
      onUpdateGroup?.(trimmed, participantCount(updated));
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Failed to update group name'), 'error');
    } finally {
      setSavingName(false);
    }
  };

  const handleSearchUsers = async (query: string) => {
    setMemberSearchQuery(query);
    try {
      setDirectoryUsers(await memberSearch.mutate(query));
    } catch {
      setDirectoryUsers([]);
    }
  };

  const handleOpenAddMembers = async () => {
    setAddMembersModalVisible(true);
    setSelectedUserIdsToAdd([]);
    await handleSearchUsers('');
  };

  const toggleSelectUserToAdd = (userId: string) => {
    setSelectedUserIdsToAdd((prev) =>
      prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId],
    );
  };

  const handleAddMembersSubmit = async () => {
    if (selectedUserIdsToAdd.length === 0) return;
    setAddingMembers(true);
    try {
      const updated = await chatActions.updateGroup.mutate(threadId, { addMemberUserIds: selectedUserIdsToAdd });
      setThreadDetails(updated);
      setAddMembersModalVisible(false);
      setSelectedUserIdsToAdd([]);
      onUpdateGroup?.(updated.name || currentGroupName, participantCount(updated));
      showAlert('Success', 'Selected members have been added to the group!', 'success');
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Failed to add members'), 'error');
    } finally {
      setAddingMembers(false);
    }
  };

  const handleRemoveMember = (member: ParticipantSummary) => {
    if ((threadDetails?.participants?.length || 0) <= MIN_GROUP_PARTICIPANTS) {
      showAlert('Cannot Remove', `A group must have at least ${MIN_GROUP_PARTICIPANTS} participants.`, 'warning');
      return;
    }
    showAlert('Remove Member', `Are you sure you want to remove ${member.fullName} from this group?`, 'warning', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          setRemovingUserId(member.userId);
          try {
            const updated = await chatActions.updateGroup.mutate(threadId, { removeUserId: member.userId });
            setThreadDetails(updated);
            onUpdateGroup?.(updated.name || currentGroupName, participantCount(updated));
          } catch (err) {
            showAlert('Error', errorMessage(err, 'Failed to remove member'), 'error');
          } finally {
            setRemovingUserId(null);
          }
        },
      },
    ]);
  };

  const handlePickMedia = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images', 'videos'],
        allowsEditing: true,
        quality: CHAT_MEDIA_QUALITY,
      });

      const asset = result.assets?.[0];
      if (!result.canceled && asset?.uri) {
        setSelectedMedia({
          uri: asset.uri,
          type: asset.type === 'video' || isVideoUri(asset.uri, asset.mimeType) ? 'VIDEO' : 'IMAGE',
        });
      }
    } catch (err) {
      showAlert('Media Error', errorMessage(err, 'Failed to select media'), 'error');
    }
  };

  const handleUpdateGroupPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: CHAT_MEDIA_QUALITY,
      });

      const asset = result.assets?.[0];
      if (!result.canceled && asset?.uri) {
        const uploaded = await mediaUpload.upload.mutate({ uri: asset.uri, entityType: 'chat_group' });
        const updated = await chatActions.updateGroup.mutate(threadId, { photoKey: uploaded.url });
        setThreadDetails(updated);
        showAlert('Success', 'Group profile photo updated!', 'success');
      }
    } catch (err) {
      showAlert('Error', errorMessage(err, 'Failed to update group photo'), 'error');
    }
  };

  const handleSend = async () => {
    const text = draft.trim();
    if ((!text && !selectedMedia) || sending || text.length > MAX_MESSAGE_LENGTH) return;

    setSending(true);
    const media = selectedMedia;

    try {
      const uploadedMediaUrl = media
        ? (
            await mediaUpload.upload.mutate({
              uri: media.uri,
              mimeType: media.type === 'VIDEO' ? 'video/mp4' : 'image/jpeg',
              entityType: 'chat_attachment',
            })
          ).url
        : undefined;

      const tempId = `temp-${Date.now()}`;
      const optimisticMsg: ChatMessage = {
        id: tempId,
        threadId,
        senderId: user?.id || 'me',
        senderName: user?.fullName || 'Me',
        senderUsn: null,
        content: text,
        mediaUrl: uploadedMediaUrl || media?.uri || null,
        mediaType: media?.type ?? null,
        status: 'SENT',
        isMine: true,
        createdAt: new Date().toISOString(),
        formattedTime: new Date()
          .toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })
          .toLowerCase(),
      };

      setOptimisticMessages((prev) => [...prev, optimisticMsg]);
      setDraft('');
      setSelectedMedia(null);

      let effectiveThreadId = threadId;
      if (isLocalThreadId(threadId)) {
        try {
          const newThread = await chatActions.startDirect.mutate(recipient.userId);
          effectiveThreadId = newThread.id;
          setThreadId(newThread.id);
        } catch {
          // Keep the local thread; the message stays visible as unsent.
        }
      }

      try {
        const saved = await chatActions.sendMessage.mutate(effectiveThreadId, {
          content: text,
          mediaUrl: uploadedMediaUrl,
          mediaType: media?.type,
        });
        setOptimisticMessages((prev) => prev.filter((m) => m.id !== tempId));
        messagesResource.setData((prev) => [...(prev ?? []), saved]);
      } catch {
        // Keep the optimistic message so the user doesn't lose what they typed.
      }

      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, SCROLL_TO_END_DELAY_MS);
    } catch (err) {
      showAlert('Send Failed', errorMessage(err, 'Could not send message.'), 'error');
    } finally {
      setSending(false);
    }
  };

  const renderMessageItem = ({ item }: { item: ChatMessage }) => {
    const isMine = Boolean(item.senderId === 'me' || (user?.id ? item.senderId === user.id : item.isMine));
    const senderPhoto = profilePhotoUri(item.senderPhotoKey ?? null);
    const mediaUrl = item.mediaUrl;

    return (
      <View style={[styles.messageRow, isMine ? styles.messageRowMine : styles.messageRowTheirs]}>
        {!isMine ? (
          <View style={styles.senderAvatarContainer}>
            {senderPhoto ? (
              <Image source={{ uri: senderPhoto }} style={styles.senderAvatarImg} contentFit="cover" />
            ) : (
              <View style={styles.groupSenderAvatar}>
                <Text style={styles.groupSenderAvatarText}>
                  {(item.senderInitials || item.senderName?.slice(0, 2) || 'U').toUpperCase()}
                </Text>
              </View>
            )}
          </View>
        ) : null}
        <View style={[styles.bubble, isMine ? styles.bubbleMine : styles.bubbleTheirs]}>
          {!isMine && isGroup ? <Text style={styles.groupSenderName}>{item.senderName}</Text> : null}

          {mediaUrl ? (
            <View style={styles.messageMediaBox}>
              {item.mediaType === 'VIDEO' || mediaUrl.includes('type=video') ? (
                <PostVideoPlayer uri={mediaUrl} />
              ) : (
                <Image source={{ uri: mediaUrl }} style={styles.messageMediaImage} contentFit="cover" />
              )}
            </View>
          ) : null}

          {item.content ? (
            <MessageBubbleCaption
              content={item.content}
              time={item.formattedTime}
              textStyle={styles.bubbleText}
              timeStyle={styles.bubbleTime}
            />
          ) : (
            <Text style={[styles.bubbleTimeStandalone, styles.bubbleTime]}>{item.formattedTime}</Text>
          )}
        </View>
      </View>
    );
  };

  const existingParticipantIds = useMemo(
    () => new Set(threadDetails?.participants?.map((p) => p.userId) || []),
    [threadDetails],
  );

  const availableUsersToAdd = useMemo(
    () => directoryUsers.filter((u) => !existingParticipantIds.has(u.userId) && u.userId !== user?.id),
    [directoryUsers, existingParticipantIds, user?.id],
  );

  // Standard cross-platform flex column: iOS lifts via KeyboardAvoidingView padding;
  // Android resizes via softwareKeyboardLayoutMode: "resize" (no manual absolute bottom offset).
  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
      onLayout={(e) => setScreenHeight(Math.round(e.nativeEvent.layout.height))}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <GlowBackground />

      <View style={[styles.headerFixed, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <BlurView intensity={blurIntensity} tint={scheme} style={StyleSheet.absoluteFill} />
          <View style={styles.headerFill} pointerEvents="none" />

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back to messages"
            onPress={onBack}
            hitSlop={12}
            style={styles.headerCircleBtn}>
            <Ionicons name="arrow-back" size={22} color={glass.textPrimary} />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isGroup ? 'Group information' : `${recipient.fullName} details`}
            onPress={handleOpenHeaderInfo}
            style={styles.headerRecipientRow}>
            <View style={[styles.headerAvatarCircle, isGroup && styles.headerGroupAvatarCircle]}>
              {isGroup ? (
                <Ionicons name="people" size={18} color={Colors.text.onBrand} />
              ) : photoUri ? (
                <Image
                  source={imageSource(photoUri)}
                  style={styles.headerAvatarImage}
                  contentFit="cover"
                  transition={150}
                />
              ) : (
                <Text style={styles.headerAvatarText}>{recipient.initials}</Text>
              )}
            </View>
            <View style={styles.headerTextBox}>
              <Text style={styles.headerTitle} numberOfLines={1} accessibilityRole="header">
                {displayName}
              </Text>
              {isGroup ? (
                <Text style={styles.headerGroupSubtitle} numberOfLines={1}>
                  {participantsCount ? `${participantsCount} members · Tap for info` : 'Tap for info & edit'}
                </Text>
              ) : (
                <Text style={styles.headerGroupSubtitle} numberOfLines={1}>
                  {recipient.department || recipient.role || 'Campus chat'}
                  {' · Tap for info'}
                </Text>
              )}
            </View>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Refresh chat"
            onPress={() => void loadMessages(true)}
            hitSlop={12}
            style={styles.headerCircleBtn}>
            {refreshing ? (
              <ActivityIndicator size="small" color={glass.accent} />
            ) : (
              <Ionicons name="refresh" size={20} color={glass.textPrimary} />
            )}
          </Pressable>
        </View>
      </View>

      <View style={styles.messagesPane}>
        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={glass.accent} />
          </View>
        ) : messages.length === 0 ? (
          <View style={styles.centerBox}>
            <View style={styles.emptyCard}>
              <BlurView
                intensity={glassBlurIntensity(INBOX_GLASS.emptyCardBlurRatio)}
                tint={scheme}
                style={StyleSheet.absoluteFill}
              />
              <View style={styles.emptyCardFill} pointerEvents="none" />
              <View style={styles.emptyAvatar}>
                {photoUri ? (
                  <Image
                    source={imageSource(photoUri)}
                    style={styles.emptyAvatarImage}
                    contentFit="cover"
                    transition={150}
                  />
                ) : isGroup ? (
                  <Ionicons name="people" size={36} color={Colors.text.onBrand} />
                ) : (
                  <Text style={styles.emptyAvatarText}>{recipient.initials}</Text>
                )}
              </View>
              <Text style={styles.emptyTitle}>{displayName}</Text>
              {isGroup ? (
                <Text style={styles.emptySub}>
                  {participantsCount ? `${participantsCount} members in this group` : 'Group Conversation'}
                </Text>
              ) : recipient.usn ? (
                <Text style={styles.emptySub}>
                  {recipient.usn} · {recipient.department || recipient.role}
                </Text>
              ) : null}
              <Text style={styles.emptyHint}>Say hello to start the conversation!</Text>
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={renderMessageItem}
            style={styles.messageList}
            contentContainerStyle={styles.messageListContent}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: false })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: false })}
          />
        )}
      </View>

      {/* Normal flex-column composer dock — stays flush above the keyboard on both iOS and Android */}
      <View style={[styles.composerDock, { paddingBottom: composerBottomPadding }]}>
        <MovingGlassBorder
          style={styles.composerOuter}
          contentStyle={styles.composerInner}
          borderWidth={CHAT_COMPOSER.rimWidth}>
          <BlurView intensity={blurIntensity} tint={scheme} style={StyleSheet.absoluteFill} />
          <View style={styles.composerFill} pointerEvents="none" />

          <View style={styles.composerBody}>
            {selectedMedia ? (
              <View style={styles.mediaPreviewBar}>
                <View style={styles.mediaPreviewThumb}>
                  {selectedMedia.type === 'VIDEO' ? (
                    <View style={styles.videoThumbBox}>
                      <Ionicons name="videocam" size={20} color={Colors.text.onBrand} />
                      <Text style={styles.videoThumbLabel}>Video</Text>
                    </View>
                  ) : (
                    <Image source={{ uri: selectedMedia.uri }} style={styles.previewImg} contentFit="cover" />
                  )}
                </View>
                <Text style={styles.mediaPreviewText} numberOfLines={1}>
                  {selectedMedia.type === 'VIDEO' ? 'Attached Video (Ready to send)' : 'Attached Photo (Ready to send)'}
                </Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Remove attachment"
                  onPress={() => setSelectedMedia(null)}
                  style={styles.mediaRemoveBtn}
                  hitSlop={10}>
                  <Ionicons name="close-circle" size={20} color={glass.danger} />
                </Pressable>
              </View>
            ) : null}

            <View style={styles.inputWrapper}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Attach photo or video"
                onPress={handlePickMedia}
                style={styles.attachBtn}
                hitSlop={8}>
                <Ionicons name="image-outline" size={22} color={glass.accent} />
              </Pressable>

              <View style={styles.inputFieldShell}>
                <TextInput
                  value={draft}
                  onChangeText={setDraft}
                  placeholder={selectedMedia ? 'Add a caption...' : 'Write a message...'}
                  placeholderTextColor={glass.textMuted}
                  multiline
                  maxLength={MAX_MESSAGE_LENGTH}
                  style={styles.inputField}
                />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Send message"
                disabled={!hasDraftContent || sending}
                onPress={handleSend}
                style={[styles.sendCircleBtn, hasDraftContent && styles.sendCircleBtnActive]}>
                {sending || uploadingMedia ? (
                  <ActivityIndicator size="small" color={hasDraftContent ? glass.textOnPill : glass.textPrimary} />
                ) : (
                  <Ionicons
                    name="send"
                    size={18}
                    color={hasDraftContent ? glass.textOnPill : glass.textPrimary}
                    style={styles.sendIcon}
                  />
                )}
              </Pressable>
            </View>
          </View>
        </MovingGlassBorder>
      </View>

      {/* Group Info & Edit Modal */}
      {isGroup ? (
        <Modal
          visible={groupInfoVisible}
          animationType="slide"
          transparent={false}
          statusBarTranslucent
          onRequestClose={() => {
            if (isEditingName) setIsEditingName(false);
            else setGroupInfoVisible(false);
          }}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <View style={[styles.modalScreen, { paddingTop: insets.top }]}>
            <LinearGradient
              colors={glass.gradient}
              locations={INBOX_GRADIENT_LOCATIONS}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <View style={styles.modalHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close group info"
                onPress={() => setGroupInfoVisible(false)}
                hitSlop={12}
                style={styles.modalBackBtn}>
                <Ionicons name="arrow-back" size={24} color={glass.textPrimary} />
              </Pressable>
              <Text style={styles.modalHeaderTitle} accessibilityRole="header">
                Group Details
              </Text>
              <View style={styles.modalHeaderSpacer} />
            </View>

            <ScrollView contentContainerStyle={styles.modalContent}>
              <View style={styles.groupInfoHero}>
                <BlurView intensity={blurIntensity} tint={scheme} style={StyleSheet.absoluteFill} />
                <View style={styles.groupInfoHeroFill} pointerEvents="none" />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Change group photo"
                  onPress={handleUpdateGroupPhoto}
                  style={styles.groupHeroAvatar}
                  hitSlop={10}>
                  {threadDetails?.photoKey ? (
                    <Image
                      source={{ uri: threadDetails.photoKey }}
                      style={styles.groupHeroAvatarImg}
                      contentFit="cover"
                    />
                  ) : (
                    <Ionicons name="people" size={44} color={Colors.text.onBrand} />
                  )}
                  <View style={styles.groupHeroCameraBadge}>
                    <Ionicons name="camera" size={14} color={Colors.text.onBrand} />
                  </View>
                </Pressable>

                {isEditingName ? (
                  <View style={styles.editNameContainer}>
                    <TextInput
                      value={editNameText}
                      onChangeText={setEditNameText}
                      placeholder="Enter group name"
                      placeholderTextColor={Colors.text.tertiary}
                      maxLength={GROUP_NAME_MAX_LENGTH}
                      autoFocus
                      style={styles.editNameInput}
                    />
                    <View style={styles.editNameActionsRow}>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Cancel editing group name"
                        onPress={() => {
                          setIsEditingName(false);
                          setEditNameText(currentGroupName);
                        }}
                        style={styles.editNameCancelBtn}>
                        <Ionicons name="close" size={20} color={Colors.text.secondary} />
                        <Text style={styles.editNameCancelText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Save group name"
                        disabled={savingName || !editNameText.trim()}
                        onPress={handleSaveGroupName}
                        style={styles.editNameSaveBtn}>
                        {savingName ? (
                          <ActivityIndicator size="small" color={Colors.text.onBrand} />
                        ) : (
                          <>
                            <Ionicons name="checkmark" size={20} color={Colors.text.onBrand} />
                            <Text style={styles.editNameSaveText}>Save</Text>
                          </>
                        )}
                      </Pressable>
                    </View>
                  </View>
                ) : (
                  <View style={styles.titleRow}>
                    <Text style={styles.groupHeroTitle}>{displayName}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Edit group name"
                      onPress={() => {
                        setEditNameText(displayName);
                        setIsEditingName(true);
                      }}
                      hitSlop={8}
                      style={styles.editNamePencilBtn}>
                      <Ionicons name="pencil-outline" size={18} color={Colors.primary.accent} />
                    </Pressable>
                  </View>
                )}

                <Text style={styles.groupHeroSub}>
                  {threadDetails?.participants?.length || participantsCount || 0} campus members
                </Text>
              </View>

              <View style={styles.membersListCard}>
                <View style={styles.membersCardHeaderRow}>
                  <Text style={styles.membersListTitle} accessibilityRole="header">
                    PARTICIPANTS ({threadDetails?.participants?.length || participantsCount || 0})
                  </Text>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Add members to group"
                    onPress={handleOpenAddMembers}
                    style={styles.addMembersPillBtn}>
                    <Ionicons name="person-add-outline" size={15} color={Colors.primary.accent} />
                    <Text style={styles.addMembersPillText}>+ Add Members</Text>
                  </Pressable>
                </View>

                {loadingDetails ? (
                  <View style={styles.membersLoading}>
                    <ActivityIndicator size="small" color={Colors.primary.main} />
                  </View>
                ) : (
                  (threadDetails?.participants || []).map((member) => {
                    const isCurrentUser = member.userId === user?.id;
                    const isRemovingThis = removingUserId === member.userId;

                    return (
                      <Pressable
                        key={member.userId}
                        accessibilityRole="button"
                        accessibilityLabel={`View ${member.fullName}`}
                        onPress={() => setContactInfoMember(member)}
                        style={({ pressed }) => [styles.modalMemberRow, pressed && styles.modalMemberRowPressed]}>
                        <View style={styles.modalMemberAvatar}>
                          <Text style={styles.modalMemberAvatarText}>{member.initials}</Text>
                        </View>
                        <View style={styles.flexFill}>
                          <View style={styles.memberNameRow}>
                            <Text style={styles.modalMemberName}>{member.fullName}</Text>
                            {isCurrentUser ? (
                              <View style={styles.youBadge}>
                                <Text style={styles.youBadgeText}>You</Text>
                              </View>
                            ) : null}
                          </View>
                          <Text style={styles.modalMemberSub}>
                            {member.usn ? `${member.usn} · ` : ''}
                            {member.department || member.role}
                          </Text>
                        </View>

                        <Ionicons
                          name="chevron-forward"
                          size={16}
                          color={glass.textMuted}
                          style={styles.memberChevron}
                        />

                        {!isCurrentUser ? (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Remove ${member.fullName}`}
                            disabled={isRemovingThis}
                            onPress={() => handleRemoveMember(member)}
                            hitSlop={10}
                            style={styles.removeMemberBtn}>
                            {isRemovingThis ? (
                              <ActivityIndicator size="small" color={Colors.status.error} />
                            ) : (
                              <Ionicons name="trash-outline" size={18} color={Colors.status.error} />
                            )}
                          </Pressable>
                        ) : null}
                      </Pressable>
                    );
                  })
                )}
              </View>
            </ScrollView>
          </View>
        </Modal>
      ) : null}

      <ChatContactInfoModal
        visible={Boolean(contactInfoMember)}
        member={contactInfoMember}
        currentUserId={user?.id}
        onClose={() => setContactInfoMember(null)}
        onRequestReport={(member) => {
          setContactInfoMember(null);
          setReportingMember(member);
        }}
        onUserBlocked={() => {
          setContactInfoMember(null);
          if (!isGroup) {
            onBack();
          } else {
            void groupDetails.mutate(threadId).then(setThreadDetails).catch(() => undefined);
            void messagesResource.refetch();
          }
        }}
      />

      {reportingMember ? (
        <ReportContentModal
          visible
          targetType="USER"
          targetId={reportingMember.userId}
          targetTitle={reportingMember.fullName}
          targetAuthorId={reportingMember.userId}
          targetAuthorName={reportingMember.fullName}
          onClose={() => setReportingMember(null)}
          onSubmitted={({ blockedUser }) => {
            setReportingMember(null);
            if (blockedUser) {
              if (!isGroup) {
                onBack();
              } else {
                void messagesResource.refetch();
              }
            }
          }}
        />
      ) : null}

      {/* Add Members Sub-Modal */}
      <Modal
        visible={addMembersModalVisible}
        animationType="slide"
        transparent={false}
        statusBarTranslucent
        onRequestClose={() => setAddMembersModalVisible(false)}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <View style={[styles.modalScreen, { paddingTop: insets.top }]}>
          <View style={styles.modalHeader}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel adding members"
              onPress={() => setAddMembersModalVisible(false)}
              hitSlop={12}
              style={styles.modalBackBtn}>
              <Ionicons name="close" size={24} color={Colors.text.primary} />
            </Pressable>
            <Text style={styles.modalHeaderTitle} accessibilityRole="header">
              Add Members
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add selected members"
              disabled={selectedUserIdsToAdd.length === 0 || addingMembers}
              onPress={handleAddMembersSubmit}
              style={[styles.addSubmitBtn, selectedUserIdsToAdd.length > 0 && styles.addSubmitBtnActive]}>
              {addingMembers ? (
                <ActivityIndicator size="small" color={Colors.text.onBrand} />
              ) : (
                <Text
                  style={[
                    styles.addSubmitBtnText,
                    selectedUserIdsToAdd.length > 0 && styles.addSubmitBtnTextActive,
                  ]}>
                  Add ({selectedUserIdsToAdd.length})
                </Text>
              )}
            </Pressable>
          </View>

          <View style={styles.searchBarWrapper}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={Colors.text.tertiary} style={styles.searchIcon} />
              <TextInput
                value={memberSearchQuery}
                onChangeText={handleSearchUsers}
                placeholder="Search campus members..."
                placeholderTextColor={Colors.text.tertiary}
                style={styles.searchInput}
              />
              {memberSearchQuery.length > 0 ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Clear search"
                  onPress={() => handleSearchUsers('')}
                  hitSlop={8}>
                  <Ionicons name="close-circle" size={18} color={Colors.text.secondary} />
                </Pressable>
              ) : null}
            </View>
          </View>

          {searchingMembers ? (
            <View style={styles.centerBox}>
              <ActivityIndicator size="large" color={Colors.primary.main} />
            </View>
          ) : availableUsersToAdd.length === 0 ? (
            <View style={styles.centerBox}>
              <Ionicons name="people-outline" size={48} color={Colors.text.tertiary} />
              <Text style={styles.emptyAddTitle}>No new members found</Text>
              <Text style={styles.emptyAddSub}>All matching campus members are already part of this group.</Text>
            </View>
          ) : (
            <FlatList
              data={availableUsersToAdd}
              keyExtractor={(item) => item.userId}
              contentContainerStyle={styles.addListContent}
              renderItem={({ item }) => {
                const selected = selectedUserIdsToAdd.includes(item.userId);
                return (
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    onPress={() => toggleSelectUserToAdd(item.userId)}
                    style={[styles.addUserRow, selected && styles.addUserRowSelected]}>
                    <View style={styles.modalMemberAvatar}>
                      <Text style={styles.modalMemberAvatarText}>{item.initials}</Text>
                    </View>
                    <View style={styles.flexFill}>
                      <Text style={styles.modalMemberName}>{item.fullName}</Text>
                      <Text style={styles.modalMemberSub}>
                        {item.usn ? `${item.usn} · ` : ''}
                        {item.department || item.role}
                      </Text>
                    </View>
                    <Ionicons
                      name={selected ? 'checkbox' : 'square-outline'}
                      size={24}
                      color={selected ? Colors.primary.main : Colors.text.tertiary}
                    />
                  </Pressable>
                );
              }}
            />
          )}
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.chatGlass;
  return StyleSheet.create({
    flexFill: {
      flex: 1,
    },
    senderAvatarContainer: {
      marginRight: 8,
      marginBottom: 4,
    },
    senderAvatarImg: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: glass.videoThumb,
    },
    messageMediaBox: {
      width: 240,
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 6,
      backgroundColor: glass.mediaBackdrop,
    },
    messageMediaImage: {
      width: '100%',
      height: 200,
      borderRadius: 12,
    },
    mediaPreviewBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.fillChip,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
      padding: 8,
      borderRadius: 14,
      marginBottom: 10,
      gap: 10,
    },
    mediaPreviewThumb: {
      width: 44,
      height: 44,
      borderRadius: 8,
      overflow: 'hidden',
      backgroundColor: glass.mediaBackdrop,
    },
    previewImg: {
      width: '100%',
      height: '100%',
    },
    videoThumbBox: {
      width: '100%',
      height: '100%',
      backgroundColor: glass.videoThumb,
      alignItems: 'center',
      justifyContent: 'center',
    },
    videoThumbLabel: {
      fontSize: 9,
      fontFamily: Typography.bold,
      color: Colors.text.onBrand,
    },
    mediaPreviewText: {
      flex: 1,
      fontSize: 12,
      fontFamily: Typography.semiBold,
      color: glass.textPrimary,
    },
    mediaRemoveBtn: {
      padding: 4,
    },
    groupHeroAvatarImg: {
      width: '100%',
      height: '100%',
      borderRadius: 44,
    },
    groupHeroCameraBadge: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      backgroundColor: Colors.status.success,
      width: 26,
      height: 26,
      borderRadius: 13,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: Colors.text.inverse,
    },
    screen: {
      flex: 1,
      backgroundColor: glass.canvasDeep,
    },
    headerFixed: {
      zIndex: 10,
      paddingBottom: 6,
    },
    messagesPane: {
      flex: 1,
      minHeight: 0,
    },
    messageList: {
      flex: 1,
    },
    composerDock: {
      width: '100%',
      paddingHorizontal: 12,
      paddingTop: 4,
      backgroundColor: 'transparent',
    },
    header: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginHorizontal: 12,
      borderRadius: 22,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.borderBlue,
    },
    headerFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fill,
    },
    headerCircleBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.circle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    headerRecipientRow: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 10,
    },
    headerAvatarCircle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: glass.avatarSoft,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginRight: 10,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    headerGroupAvatarCircle: {
      backgroundColor: glass.avatarGroupDeep,
    },
    headerTextBox: {
      flex: 1,
    },
    headerGroupSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 11,
      color: glass.textSecondary,
      marginTop: 1,
    },
    headerAvatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 20,
    },
    headerAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: Colors.text.onBrand,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      fontWeight: '700',
      color: glass.textPrimary,
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    emptyCard: {
      width: '100%',
      maxWidth: 340,
      alignItems: 'center',
      paddingHorizontal: 24,
      paddingVertical: 28,
      borderRadius: INBOX_GLASS.sheetRadius,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
    },
    emptyCardFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fill,
    },
    emptyAvatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: glass.avatarBright,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 14,
      overflow: 'hidden',
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
    },
    emptyAvatarImage: {
      width: '100%',
      height: '100%',
      borderRadius: 40,
    },
    emptyAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 26,
      color: Colors.text.onBrand,
    },
    emptyTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: glass.textPrimary,
      marginBottom: 4,
    },
    emptySub: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      marginBottom: 8,
      textAlign: 'center',
    },
    emptyHint: {
      fontFamily: Typography.medium,
      fontSize: 14,
      color: glass.accent,
      marginTop: 6,
      textAlign: 'center',
    },

    messageListContent: {
      paddingHorizontal: 16,
      paddingVertical: 14,
      gap: 10,
      paddingBottom: 20,
    },
    messageRow: {
      flexDirection: 'row',
      marginVertical: 3,
      width: '100%',
    },
    messageRowMine: {
      justifyContent: 'flex-end',
    },
    messageRowTheirs: {
      justifyContent: 'flex-start',
    },
    bubble: {
      maxWidth: '78%',
      paddingHorizontal: 16,
      paddingVertical: 11,
      borderRadius: 20,
    },
    bubbleMine: {
      backgroundColor: glass.bubbleMine,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 6,
      borderWidth: 1,
      borderColor: glass.borderBlueSoft,
    },
    bubbleTheirs: {
      backgroundColor: glass.fillStrong,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      borderBottomRightRadius: 20,
      borderBottomLeftRadius: 6,
    },
    bubbleText: {
      fontFamily: Typography.regular,
      fontSize: 15,
      lineHeight: 21,
      color: glass.textPrimary,
    },
    bubbleTimeStandalone: {
      fontFamily: Typography.regular,
      fontSize: 11,
      marginTop: 4,
    },
    bubbleTime: {
      color: glass.textMuted,
      textAlign: 'right',
    },

    composerOuter: {
      width: '100%',
      alignSelf: 'stretch',
      borderRadius: 24,
    },
    composerInner: {
      borderRadius: 22.5,
    },
    composerFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fill,
    },
    composerBody: {
      paddingHorizontal: 14,
      paddingTop: 12,
      paddingBottom: 10,
    },
    inputWrapper: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 10,
    },
    attachBtn: {
      width: 42,
      height: 42,
      borderRadius: 21,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.fillChip,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
      marginBottom: 2,
    },
    inputFieldShell: {
      flex: 1,
      borderRadius: 22,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      backgroundColor: glass.fillChip,
      overflow: 'hidden',
    },
    inputField: {
      minHeight: 44,
      maxHeight: 110,
      paddingHorizontal: 16,
      paddingVertical: 11,
      color: glass.textPrimary,
      fontFamily: Typography.regular,
      fontSize: 15,
    },
    sendCircleBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: glass.circle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendCircleBtnActive: {
      backgroundColor: glass.pill,
      borderColor: glass.pillBorder,
      shadowColor: glass.pillGlow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 10,
      elevation: 6,
    },
    sendIcon: {
      marginLeft: 2,
    },
    groupSenderAvatar: {
      width: 28,
      height: 28,
      borderRadius: 14,
      backgroundColor: glass.avatarBright,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 6,
      alignSelf: 'flex-end',
      marginBottom: 4,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    groupSenderAvatarText: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: Colors.text.onBrand,
    },
    groupSenderName: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: glass.accent,
      marginBottom: 2,
    },

    // Group Info Modal styles
    modalScreen: {
      flex: 1,
      backgroundColor: glass.canvasDeep,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      zIndex: 2,
    },
    modalHeaderSpacer: {
      width: 40,
    },
    modalBackBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.circle,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    modalHeaderTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    modalContent: {
      padding: 16,
      paddingBottom: 40,
    },
    groupInfoHero: {
      alignItems: 'center',
      paddingVertical: 24,
      borderRadius: 24,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.borderBlueSoft,
      marginBottom: 16,
      paddingHorizontal: 16,
      backgroundColor: 'transparent',
    },
    groupInfoHeroFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fillStrong,
    },
    groupHeroAvatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: Colors.primary.main,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    titleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
      marginBottom: 4,
    },
    groupHeroTitle: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: glass.textPrimary,
      textAlign: 'center',
    },
    editNamePencilBtn: {
      padding: 6,
      borderRadius: 14,
      backgroundColor: glass.accentTint,
    },
    editNameContainer: {
      width: '100%',
      alignItems: 'center',
      marginVertical: 6,
    },
    editNameInput: {
      width: '90%',
      height: 44,
      borderRadius: 14,
      backgroundColor: Colors.background.input,
      borderWidth: 1.5,
      borderColor: Colors.primary.main,
      paddingHorizontal: 14,
      color: Colors.text.primary,
      fontFamily: Typography.semiBold,
      fontSize: 16,
      textAlign: 'center',
    },
    editNameActionsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 10,
    },
    editNameCancelBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingVertical: 7,
      borderRadius: 12,
      backgroundColor: Colors.background.surfaceHover,
      gap: 4,
    },
    editNameCancelText: {
      fontFamily: Typography.medium,
      fontSize: 13,
      color: Colors.text.secondary,
    },
    editNameSaveBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 18,
      paddingVertical: 7,
      borderRadius: 12,
      backgroundColor: Colors.primary.main,
      gap: 4,
    },
    editNameSaveText: {
      fontFamily: Typography.bold,
      fontSize: 13,
      color: Colors.text.onBrand,
    },
    groupHeroSub: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      marginTop: 2,
    },
    membersListCard: {
      backgroundColor: glass.fillStrong,
      borderRadius: 20,
      borderWidth: 1,
      borderColor: glass.borderBlueSoft,
      padding: 16,
    },
    membersCardHeaderRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    membersListTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: glass.textSecondary,
      letterSpacing: 0.6,
    },
    membersLoading: {
      padding: 28,
      alignItems: 'center',
    },
    addMembersPillBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: glass.accentTint,
      paddingHorizontal: 10,
      paddingVertical: 5,
      borderRadius: 12,
    },
    addMembersPillText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.text.accent,
    },
    modalMemberRow: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: glass.borderSoft,
    },
    modalMemberRowPressed: {
      opacity: 0.85,
    },
    memberNameRow: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    memberChevron: {
      marginRight: 4,
    },
    modalMemberAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: glass.avatarSoft,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    modalMemberAvatarText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.onBrand,
    },
    modalMemberName: {
      fontFamily: Typography.medium,
      fontSize: 15,
      color: glass.textPrimary,
    },
    youBadge: {
      backgroundColor: Colors.primary.main,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 6,
      marginLeft: 6,
    },
    youBadgeText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
      color: Colors.text.onBrand,
    },
    modalMemberSub: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 2,
    },
    removeMemberBtn: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: Colors.status.errorBackground,
    },

    // Add Members Sub-Modal Styles
    addSubmitBtn: {
      paddingHorizontal: 14,
      paddingVertical: 6,
      borderRadius: 14,
      backgroundColor: Colors.background.surfaceHover,
    },
    addSubmitBtnActive: {
      backgroundColor: Colors.primary.main,
    },
    addSubmitBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.text.tertiary,
    },
    addSubmitBtnTextActive: {
      color: Colors.text.onBrand,
    },
    searchBarWrapper: {
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.input,
      borderRadius: 18,
      borderWidth: 1.2,
      borderColor: Colors.border.subtle,
      paddingHorizontal: 14,
      height: 46,
    },
    searchIcon: {
      marginRight: 10,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14,
      color: Colors.text.primary,
    },
    addListContent: {
      paddingHorizontal: 16,
      paddingBottom: 40,
    },
    addUserRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: Colors.background.surface,
      borderRadius: 16,
      paddingHorizontal: 14,
      paddingVertical: 12,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      marginBottom: 8,
    },
    addUserRowSelected: {
      borderColor: Colors.primary.main,
      backgroundColor: glass.selectedRow,
    },
    emptyAddTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: Colors.text.primary,
      marginTop: 12,
      marginBottom: 4,
    },
    emptyAddSub: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: Colors.text.secondary,
      textAlign: 'center',
      maxWidth: 260,
    },
  });
}
