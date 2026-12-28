import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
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

import { openGlobalImageCropper, useAppAlert } from '@/components/ui';
import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import { GROUP_PHOTO_QUALITY, NEW_GROUP_NAME_MAX_LENGTH } from '@/features/chat/constants/chat.constants';
import { INBOX_GLASS, INBOX_GRADIENT_LOCATIONS } from '@/features/chat/constants/inbox-glass.constants';
import { useChatActions } from '@/features/chat/hooks/use-chat-actions';
import { useDebouncedUserSearch } from '@/features/chat/hooks/use-debounced-user-search';
import { createGroupFormSchema } from '@/features/chat/schemas/chat.schema';
import type { ChatThread, SearchUser } from '@/features/chat/types/chat.types';
import { glassBlurIntensity } from '@/features/chat/utils/glass-blur';
import { useMediaUpload } from '@/hooks/use-media-upload';
import { errorMessage as toMessage } from '@/lib/api/error-message';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useAppTheme } from '@/theme/app-theme';

type CreateGroupModalProps = {
  visible: boolean;
  directoryUsers: SearchUser[];
  onClose: () => void;
  onGroupCreated: (thread: ChatThread) => void;
};

export function CreateGroupModal({ visible, directoryUsers, onClose, onGroupCreated }: CreateGroupModalProps) {
  const insets = useSafeAreaInsets();
  const { scheme, colors: Colors } = useAppTheme();
  const isDark = scheme === 'dark';
  const glass = Colors.chatGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const imageSource = useAuthedImageSource();
  const blurIntensity = glassBlurIntensity();

  const { showAlert } = useAppAlert();
  const chatActions = useChatActions();
  const mediaUpload = useMediaUpload();

  const [groupName, setGroupName] = useState('');
  const [groupPhotoUri, setGroupPhotoUri] = useState<string | null>(null);
  const [groupPhotoKey, setGroupPhotoKey] = useState<string | null>(null);
  const uploadingPhoto = mediaUpload.upload.isPending;
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<SearchUser[]>([]);
  const { results: searchResults, isSearching: searching } = useDebouncedUserSearch(searchQuery);
  const creating = chatActions.createGroup.isPending;
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const displayedUsers = searchQuery.trim().length > 0 ? searchResults : directoryUsers;
  const canCreate = Boolean(groupName.trim()) && selectedUsers.length > 0 && !creating;

  const toggleSelectUser = (user: SearchUser) => {
    setErrorMessage(null);
    setSelectedUsers((prev) =>
      prev.some((u) => u.userId === user.userId) ? prev.filter((u) => u.userId !== user.userId) : [...prev, user],
    );
  };

  const removeSelectedUser = (userId: string) => {
    setSelectedUsers((prev) => prev.filter((u) => u.userId !== userId));
  };

  const handlePickGroupPhoto = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: GROUP_PHOTO_QUALITY,
      });
      const pickedUri = result.assets?.[0]?.uri;
      if (!result.canceled && pickedUri) {
        openGlobalImageCropper({
          uri: pickedUri,
          aspect: [1, 1],
          title: 'Crop Group Photo',
          onCrop: async (croppedUri) => {
            try {
              const uploaded = await mediaUpload.upload.mutate({ uri: croppedUri, entityType: 'chat_group' });
              setGroupPhotoUri(croppedUri);
              setGroupPhotoKey(uploaded.url);
            } catch (err) {
              showAlert('Photo Error', toMessage(err, 'Could not upload group photo.'), 'error');
            }
          },
        });
      }
    } catch (err) {
      showAlert('Photo Error', toMessage(err, 'Could not pick group photo.'), 'error');
    }
  };

  const handleCreateGroup = async () => {
    const parsed = createGroupFormSchema.safeParse({
      name: groupName,
      memberUserIds: selectedUsers.map((u) => u.userId),
      photoKey: groupPhotoKey ?? undefined,
    });
    if (!parsed.success) {
      setErrorMessage(firstIssueMessage(parsed.error));
      return;
    }

    setErrorMessage(null);
    try {
      onGroupCreated(await chatActions.createGroup.mutate(parsed.data));
    } catch (err) {
      setErrorMessage(toMessage(err, 'Failed to create group. Please try again.'));
    }
  };

  const renderMemberItem = ({ item }: { item: SearchUser }) => {
    const isSelected = selectedUsers.some((u) => u.userId === item.userId);
    const photoUri = profilePhotoUri(item.photoKey ?? null);

    return (
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: isSelected }}
        accessibilityLabel={item.fullName}
        onPress={() => toggleSelectUser(item)}
        style={({ pressed }) => [
          styles.memberCard,
          isSelected && styles.memberCardSelected,
          pressed && styles.memberCardPressed,
        ]}>
        <View style={styles.avatarCircle}>
          {photoUri ? (
            <Image source={imageSource(photoUri)} style={styles.avatarImage} contentFit="cover" transition={150} />
          ) : (
            <Text style={styles.avatarText}>{item.initials}</Text>
          )}
        </View>

        <View style={styles.memberInfo}>
          <Text style={styles.memberName} numberOfLines={1}>
            {item.fullName}
          </Text>
          <Text style={styles.memberSubtitle} numberOfLines={1}>
            {item.usn ? `${item.usn} · ` : ''}
            {item.department || item.role}
          </Text>
        </View>

        <View style={[styles.checkboxCircle, isSelected && styles.checkboxCircleSelected]}>
          {isSelected ? <Ionicons name="checkmark" size={16} color={Colors.text.onBrand} /> : null}
        </View>
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent={false} statusBarTranslucent onRequestClose={onClose}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <LinearGradient
          colors={glass.gradient}
          locations={INBOX_GRADIENT_LOCATIONS}
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        />

        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            onPress={onClose}
            hitSlop={12}
            style={styles.headerCircleBtn}>
            <Ionicons name="close" size={22} color={glass.textPrimary} />
          </Pressable>

          <View style={styles.headerTitleBox}>
            <Text style={styles.headerTitle} accessibilityRole="header">
              New Group
            </Text>
            <Text style={styles.headerSubtitle} numberOfLines={1}>
              {selectedUsers.length} member{selectedUsers.length === 1 ? '' : 's'} selected
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Create group"
            disabled={!canCreate}
            onPress={handleCreateGroup}
            style={[styles.createBtn, !canCreate && styles.createBtnDisabled]}>
            {creating ? (
              <ActivityIndicator size="small" color={glass.textOnPill} />
            ) : (
              <Text style={[styles.createBtnText, !canCreate && styles.createBtnTextDisabled]}>Create</Text>
            )}
          </Pressable>
        </View>

        <View style={[styles.glassSheet, { marginBottom: Math.max(insets.bottom, 12) }]}>
          <BlurView intensity={blurIntensity} tint={scheme} style={StyleSheet.absoluteFill} />
          <View style={styles.glassSheetFill} pointerEvents="none" />
          <View style={styles.glassSheetRim} pointerEvents="none" />

          <View style={styles.groupInputSection}>
            <Pressable
              onPress={handlePickGroupPhoto}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="Add group photo"
              style={styles.groupAvatarWrap}>
              <View style={styles.groupAvatarCircle}>
                {uploadingPhoto ? (
                  <ActivityIndicator size="small" color={Colors.text.onBrand} />
                ) : groupPhotoUri ? (
                  <Image source={{ uri: groupPhotoUri }} style={styles.groupAvatarImg} contentFit="cover" />
                ) : (
                  <Ionicons name="camera-outline" size={24} color={Colors.text.onBrand} />
                )}
              </View>
              <View style={styles.groupAvatarBadge}>
                <Ionicons name="add" size={12} color={Colors.text.onBrand} />
              </View>
            </Pressable>
            <View style={styles.groupNameShell}>
              <TextInput
                value={groupName}
                onChangeText={(text) => {
                  setGroupName(text);
                  setErrorMessage(null);
                }}
                placeholder="Group name (e.g. Study Group, Project Team)"
                placeholderTextColor={glass.textMuted}
                maxLength={NEW_GROUP_NAME_MAX_LENGTH}
                style={styles.groupNameInput}
              />
            </View>
          </View>

          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={glass.danger} style={styles.errorIcon} />
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {selectedUsers.length > 0 ? (
            <View style={styles.selectedTrayWrapper}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.selectedTrayContent}>
                {selectedUsers.map((u) => (
                  <View key={u.userId} style={styles.chip}>
                    <View style={styles.chipAvatar}>
                      <Text style={styles.chipAvatarText}>{u.initials.slice(0, 2)}</Text>
                    </View>
                    <Text style={styles.chipName} numberOfLines={1}>
                      {u.fullName.split(' ')[0]}
                    </Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Remove ${u.fullName}`}
                      hitSlop={8}
                      onPress={() => removeSelectedUser(u.userId)}
                      style={styles.chipRemoveBtn}>
                      <Ionicons name="close" size={12} color={glass.textPrimary} />
                    </Pressable>
                  </View>
                ))}
              </ScrollView>
            </View>
          ) : null}

          <View style={styles.searchBarWrapper}>
            <View style={styles.searchBar}>
              <Ionicons name="search" size={18} color={glass.textMuted} style={styles.searchIcon} />
              <TextInput
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search members to add..."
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

          <View style={styles.membersSection}>
            <Text style={styles.sectionTitle}>
              {searchQuery.trim().length > 0
                ? `Results (${displayedUsers.length})`
                : `Suggested members (${displayedUsers.length})`}
            </Text>

            {searching ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="small" color={glass.accent} />
              </View>
            ) : displayedUsers.length === 0 ? (
              <View style={styles.centerBox}>
                <Text style={styles.emptyText}>No members found</Text>
              </View>
            ) : (
              <FlatList
                data={displayedUsers}
                keyExtractor={(item) => item.userId}
                renderItem={renderMemberItem}
                contentContainerStyle={[styles.listContent, { paddingBottom: Math.max(insets.bottom, 24) }]}
                keyboardShouldPersistTaps="handled"
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.chatGlass;
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: glass.canvasDeep,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 14,
      paddingVertical: 10,
      zIndex: 2,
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
    headerTitleBox: {
      alignItems: 'center',
      flex: 1,
      paddingHorizontal: 8,
    },
    headerTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    headerSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 1,
    },
    createBtn: {
      backgroundColor: glass.pill,
      paddingHorizontal: 16,
      paddingVertical: 9,
      borderRadius: 18,
      minWidth: 72,
      alignItems: 'center',
      justifyContent: 'center',
    },
    createBtnDisabled: {
      backgroundColor: glass.fillChip,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    createBtnText: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.textOnPill,
    },
    createBtnTextDisabled: {
      color: glass.textMuted,
    },
    glassSheet: {
      flex: 1,
      marginHorizontal: 14,
      borderRadius: INBOX_GLASS.sheetRadius,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: glass.borderBlueSoft,
      backgroundColor: 'transparent',
    },
    glassSheetFill: {
      ...StyleSheet.absoluteFill,
      backgroundColor: glass.fillStrong,
    },
    glassSheetRim: {
      ...StyleSheet.absoluteFill,
      borderRadius: INBOX_GLASS.sheetRadius,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderHighlight,
    },
    groupInputSection: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 14,
      paddingTop: 16,
      paddingBottom: 12,
      gap: 12,
    },
    groupAvatarWrap: {
      width: 56,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
    },
    groupAvatarCircle: {
      width: 52,
      height: 52,
      borderRadius: 26,
      backgroundColor: glass.avatarStrong,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderWidth: 1.5,
      borderColor: glass.borderBlue,
    },
    groupAvatarImg: {
      width: '100%',
      height: '100%',
    },
    groupAvatarBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      backgroundColor: Colors.status.success,
      width: 20,
      height: 20,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: glass.badgeRing,
      zIndex: 2,
    },
    groupNameShell: {
      flex: 1,
      borderRadius: 16,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      backgroundColor: glass.fillChip,
      paddingHorizontal: 14,
      paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    },
    groupNameInput: {
      fontFamily: Typography.medium,
      fontSize: 15,
      color: glass.textPrimary,
      padding: 0,
    },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      marginHorizontal: 14,
      marginBottom: 8,
      backgroundColor: glass.dangerFill,
      borderRadius: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.dangerBorder,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    errorIcon: {
      marginRight: 6,
    },
    errorText: {
      fontFamily: Typography.medium,
      fontSize: 13,
      color: glass.danger,
      flex: 1,
    },
    selectedTrayWrapper: {
      paddingVertical: 8,
    },
    selectedTrayContent: {
      paddingHorizontal: 14,
      gap: 8,
    },
    chip: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: glass.fillChip,
      borderRadius: 20,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderBlueSoft,
      paddingVertical: 5,
      paddingLeft: 5,
      paddingRight: 8,
    },
    chipAvatar: {
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: glass.avatar,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 6,
    },
    chipAvatarText: {
      fontFamily: Typography.semiBold,
      fontSize: 10,
      color: Colors.text.onBrand,
    },
    chipName: {
      fontFamily: Typography.medium,
      fontSize: 13,
      color: glass.textPrimary,
      marginRight: 6,
      maxWidth: 90,
    },
    chipRemoveBtn: {
      width: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: glass.fillChipPressed,
      alignItems: 'center',
      justifyContent: 'center',
    },
    searchBarWrapper: {
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: INBOX_GLASS.searchRadius,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
      paddingHorizontal: 12,
      height: 46,
      backgroundColor: glass.fillChip,
    },
    searchIcon: {
      marginRight: 8,
    },
    searchInput: {
      flex: 1,
      fontFamily: Typography.regular,
      fontSize: 14,
      color: glass.textPrimary,
    },
    membersSection: {
      flex: 1,
      paddingTop: 2,
    },
    sectionTitle: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: glass.textSecondary,
      textTransform: 'uppercase',
      letterSpacing: 0.6,
      paddingHorizontal: 16,
      paddingVertical: 6,
    },
    listContent: {
      paddingHorizontal: 14,
      paddingTop: 4,
      gap: 8,
    },
    memberCard: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 12,
      paddingHorizontal: 12,
      borderRadius: INBOX_GLASS.chipRadius,
      backgroundColor: glass.fillChip,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.border,
    },
    memberCardSelected: {
      borderColor: glass.borderBlue,
      backgroundColor: glass.selectedFill,
    },
    memberCardPressed: {
      opacity: 0.88,
    },
    avatarCircle: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: glass.avatar,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      marginRight: 12,
      borderWidth: StyleSheet.hairlineWidth,
      borderColor: glass.borderSoft,
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    avatarText: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: Colors.text.onBrand,
    },
    memberInfo: {
      flex: 1,
      marginRight: 8,
    },
    memberName: {
      fontFamily: Typography.medium,
      fontSize: 15,
      color: glass.textPrimary,
    },
    memberSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 2,
    },
    checkboxCircle: {
      width: 24,
      height: 24,
      borderRadius: 12,
      borderWidth: 2,
      borderColor: glass.border,
      alignItems: 'center',
      justifyContent: 'center',
    },
    checkboxCircleSelected: {
      backgroundColor: Colors.primary.main,
      borderColor: Colors.primary.accent,
    },
    centerBox: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
    },
    emptyText: {
      fontFamily: Typography.regular,
      fontSize: 14,
      color: glass.textMuted,
    },
  });
}
