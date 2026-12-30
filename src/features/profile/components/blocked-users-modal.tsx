import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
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

import { type ColorTokens } from '@/constants/colors';
import { CenteredDialog } from '@/constants/theme';
import { Typography } from '@/constants/fonts';
import { type BlockedUser, moderationApi } from '@/features/admin';
import { useAuthedImageSource } from '@/features/auth';
import { errorMessage } from '@/lib/api/error-message';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { useColors } from '@/theme/app-theme';

type BlockedUsersModalProps = {
  visible: boolean;
  onClose: () => void;
};

export function BlockedUsersModal({ visible, onClose }: BlockedUsersModalProps) {
  const Colors = useColors();
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const insets = useSafeAreaInsets();
  const imageSource = useAuthedImageSource();

  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmUnblockId, setConfirmUnblockId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadBlocked = useCallback(async (isRefresh = false) => {
    try {
      setLoadError(null);
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const list = await moderationApi.listBlockedUsers();
      setBlockedUsers(list);
    } catch (err) {
      setLoadError(errorMessage(err, 'Could not load blocked users.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (visible) {
      setConfirmUnblockId(null);
      void loadBlocked(false);
    }
  }, [visible, loadBlocked]);

  const handleConfirmUnblock = async (item: BlockedUser) => {
    try {
      setBusyId(item.blockedUserId);
      setLoadError(null);
      await moderationApi.unblockUser(item.blockedUserId);
      setBlockedUsers((prev) => prev.filter((row) => row.blockedUserId !== item.blockedUserId));
      setConfirmUnblockId(null);
    } catch (err) {
      setLoadError(errorMessage(err, 'Could not unblock user.'));
    } finally {
      setBusyId(null);
    }
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={onClose}>
      <View
        style={[
          styles.backdrop,
          {
            paddingTop: Math.max(insets.top, 20),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Dismiss blocked users"
        />
        <View style={styles.screen}>
          <View style={styles.header}>
            <View style={styles.headerTextWrap}>
              <Text style={styles.title}>Blocked Users</Text>
              <Text style={styles.subtitle}>Blocked users cannot message you and their posts are hidden</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={onClose} hitSlop={10} style={styles.backBtn}>
              <Ionicons name="close" size={20} color={Colors.text.primary} />
            </Pressable>
          </View>

        {loadError ? (
          <View style={styles.errorBanner}>
            <Text style={styles.errorBannerText}>{loadError}</Text>
            <Pressable accessibilityRole="button" onPress={() => void loadBlocked(false)} style={styles.retryPill}>
              <Text style={styles.retryPillText}>Retry</Text>
            </Pressable>
          </View>
        ) : null}

        {loading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={Colors.primary.main} />
          </View>
        ) : (
          <FlatList
            data={blockedUsers}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={() => void loadBlocked(true)}
                tintColor={Colors.primary.main}
              />
            }
            ListEmptyComponent={
              <View style={styles.centerBox}>
                <Ionicons name="shield-checkmark-outline" size={40} color={Colors.text.tertiary} />
                <Text style={styles.emptyText}>You haven’t blocked anyone.</Text>
              </View>
            }
            renderItem={({ item }) => {
              const photoUri = profilePhotoUri(item.blockedUserPhotoKey ?? null);
              const isBusy = busyId === item.blockedUserId;
              return (
                <View style={styles.rowCard}>
                  <View style={styles.avatar}>
                    {photoUri ? (
                      <Image source={imageSource(photoUri)} style={styles.avatarImg} contentFit="cover" />
                    ) : (
                      <Text style={styles.avatarText}>
                        {(item.blockedUserName || 'U').charAt(0).toUpperCase()}
                      </Text>
                    )}
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {item.blockedUserName}
                    </Text>
                    <Text style={styles.metaText}>
                      Blocked on {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  {confirmUnblockId === item.blockedUserId ? (
                    <View style={styles.confirmRow}>
                      <Pressable
                        accessibilityRole="button"
                        disabled={isBusy}
                        onPress={() => setConfirmUnblockId(null)}
                        style={styles.cancelUnblockBtn}>
                        <Text style={styles.cancelUnblockText}>Cancel</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        disabled={isBusy}
                        onPress={() => void handleConfirmUnblock(item)}
                        style={styles.confirmUnblockBtn}>
                        {isBusy ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Text style={styles.confirmUnblockText}>Confirm</Text>
                        )}
                      </Pressable>
                    </View>
                  ) : (
                    <Pressable
                      accessibilityRole="button"
                      disabled={isBusy}
                      onPress={() => setConfirmUnblockId(item.blockedUserId)}
                      style={styles.unblockBtn}>
                      <Text style={styles.unblockText}>Unblock</Text>
                    </Pressable>
                  )}
                </View>
              );
            }}
          />
        )}
        </View>
      </View>
    </Modal>
  );
}

function createStyles(Colors: ColorTokens) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: Colors.campusGlass.modalBackdrop,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: CenteredDialog.screenInset,
    },
    screen: {
      width: '100%',
      maxWidth: 420,
      maxHeight: CenteredDialog.maxHeight,
      backgroundColor: Colors.campusGlass.dialogFill,
      borderRadius: 24,
      borderWidth: 1.5,
      borderColor: Colors.campusGlass.modalBorder,
      paddingHorizontal: 18,
      paddingTop: 18,
      paddingBottom: 16,
      overflow: 'hidden',
      boxShadow: Colors.campusGlass.shadowModal,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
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
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
      backgroundColor: Colors.status.errorBackground,
      borderWidth: 1,
      borderColor: Colors.border.error,
      borderRadius: 12,
      paddingHorizontal: 12,
      paddingVertical: 10,
      marginBottom: 12,
    },
    errorBannerText: {
      flex: 1,
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: Colors.status.error,
    },
    retryPill: {
      backgroundColor: Colors.status.error,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
    },
    retryPillText: {
      fontFamily: Typography.bold,
      fontSize: 11.5,
      color: '#FFFFFF',
    },
    confirmRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    cancelUnblockBtn: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
      backgroundColor: Colors.background.pillInactive,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
    },
    cancelUnblockText: {
      fontFamily: Typography.semiBold,
      fontSize: 12,
      color: Colors.text.primary,
    },
    confirmUnblockBtn: {
      paddingHorizontal: 10,
      paddingVertical: 7,
      borderRadius: 10,
      backgroundColor: Colors.primary.main,
    },
    confirmUnblockText: {
      fontFamily: Typography.bold,
      fontSize: 12,
      color: '#FFFFFF',
    },
    listContent: {
      paddingBottom: 24,
      gap: 10,
    },
    rowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: Colors.background.surface,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      padding: 12,
    },
    avatar: {
      width: 42,
      height: 42,
      borderRadius: 21,
      backgroundColor: Colors.background.input,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    avatarImg: {
      width: '100%',
      height: '100%',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 16,
      color: Colors.primary.main,
    },
    rowInfo: {
      flex: 1,
      minWidth: 0,
    },
    userName: {
      fontFamily: Typography.semiBold,
      fontSize: 15,
      color: Colors.text.primary,
    },
    metaText: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: Colors.text.tertiary,
      marginTop: 2,
    },
    unblockBtn: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 10,
      backgroundColor: Colors.background.input,
      borderWidth: 1,
      borderColor: Colors.border.subtle,
      minWidth: 78,
      alignItems: 'center',
    },
    unblockText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: Colors.primary.main,
    },
  });
}
