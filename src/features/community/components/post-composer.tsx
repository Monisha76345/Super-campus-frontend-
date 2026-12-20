import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { openGlobalImageCropper, useAppAlert } from '@/components/ui';
import { type ColorTokens, withAlpha } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { FeedGlassDialog } from '@/features/community/components/feed-glass-dialog';
import { MAX_POST_MEDIA } from '@/features/community/constants/community.constants';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type { FeedIconName, PostVisibility } from '@/features/community/types/community.types';
import { useAppTheme } from '@/theme/app-theme';

const MAX_VIDEO_SECONDS = 150;
const CHOICE_TINT_ALPHA = 0.15;

const VISIBILITY_OPTIONS: { id: PostVisibility; label: string; icon: FeedIconName }[] = [
  { id: 'ONLY_ME', label: 'Only me', icon: 'lock-closed-outline' },
  { id: 'CAMPUS', label: 'Campus', icon: 'school-outline' },
  { id: 'PUBLIC', label: 'Public', icon: 'globe-outline' },
];

type PostComposerProps = {
  userInitial?: string;
  isSubmitting?: boolean;
  onClose?: () => void;
  onSubmit: (content: string, mediaUrls: string[], visibility: PostVisibility) => Promise<boolean>;
}

export function PostComposer({
  userInitial = 'U',
  isSubmitting = false,
  onClose,
  onSubmit,
}: PostComposerProps) {
  const { colors: Colors } = useAppTheme();
  const { showAlert } = useAppAlert();
  const glass = Colors.campusGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);
  const mediaChoices: {
    key: string;
    label: string;
    icon: FeedIconName;
    tint: string;
    limited?: boolean;
    onPress: () => void;
  }[] = [
    { key: 'camera-photo', label: 'Take photo', icon: 'camera', tint: Colors.accent.sky, onPress: () => handleCaptureCamera('image') },
    { key: 'camera-video', label: 'Record video', icon: 'videocam', tint: Colors.accent.pink, limited: true, onPress: () => handleCaptureCamera('video') },
    { key: 'gallery-photo', label: 'Photo gallery', icon: 'images', tint: Colors.accent.indigo, onPress: () => handlePickFromGallery('image') },
    { key: 'gallery-video', label: 'Video gallery', icon: 'film', tint: Colors.accent.green, limited: true, onPress: () => handlePickFromGallery('video') },
  ];

  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<PostVisibility>('CAMPUS');
  const [selectedMedia, setSelectedMedia] = useState<{ uri: string; type: 'image' | 'video'; duration?: number }[]>([]);
  const [showMediaChoiceModal, setShowMediaChoiceModal] = useState(false);

  const processPickedAsset = (asset: ImagePicker.ImagePickerAsset) => {
    const isVideo =
      asset.type === 'video' ||
      (asset.mimeType && asset.mimeType.startsWith('video/')) ||
      /\.(mp4|mov|m4v|webm)$/i.test(asset.uri);

    let durationSec: number | undefined;
    if (asset.duration) {
      durationSec =
        asset.duration > 1000 ? Math.round(asset.duration / 1000) : Math.round(asset.duration);
      if (isVideo && durationSec > MAX_VIDEO_SECONDS) {
        showAlert(
          'Video Too Long',
          `Selected video is ${durationSec}s. Supercampus allows videos up to ${MAX_VIDEO_SECONDS} seconds.`,
          'warning',
        );
        return null;
      }
    }

    return {
      uri: asset.uri,
      type: (isVideo ? 'video' : 'image') as 'image' | 'video',
      duration: durationSec,
    };
  };

  const handlePickFromGallery = async (mediaType: 'image' | 'video') => {
    setShowMediaChoiceModal(false);
    if (selectedMedia.length >= 4) {
      showAlert('Limit Reached', `You can attach up to ${MAX_POST_MEDIA} photos or videos.`, 'warning');
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showAlert('Permission Needed', 'Please allow photo/video access in device settings.', 'warning');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: mediaType === 'video' ? ['videos'] : ['images'],
      allowsMultipleSelection: true,
      selectionLimit: 4 - selectedMedia.length,
      videoMaxDuration: 150,
      quality: 0.85,
    });

    if (!result.canceled && result.assets) {
      const items: { uri: string; type: 'image' | 'video'; duration?: number }[] = [];
      for (const asset of result.assets) {
        const processed = processPickedAsset(asset);
        if (processed) items.push(processed);
      }
      if (mediaType === 'video' || items.length === 0) {
        // Videos go straight through — no crop
        setSelectedMedia((prev) => [...prev, ...items].slice(0, 4));
      } else {
        // Images: crop each one sequentially before adding
        const cropNext = (index: number, cropped: typeof items) => {
          if (index >= items.length) {
            setSelectedMedia((prev) => [...prev, ...cropped].slice(0, 4));
            return;
          }
          const item = items[index];
          openGlobalImageCropper({
            uri: item.uri,
            title: 'Crop Photo',
            onCrop: (croppedUri) => {
              cropNext(index + 1, [...cropped, { ...item, uri: croppedUri }]);
            },
            onCancel: () => {
              // Skip this image, continue with next
              cropNext(index + 1, cropped);
            },
          });
        };
        cropNext(0, []);
      }
    }
  };

  const handleCaptureCamera = async (mediaType: 'image' | 'video') => {
    setShowMediaChoiceModal(false);
    if (selectedMedia.length >= 4) {
      showAlert('Limit Reached', `You can attach up to ${MAX_POST_MEDIA} photos or videos.`, 'warning');
      return;
    }

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      showAlert('Permission Needed', 'Please allow camera access in device settings.', 'warning');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: mediaType === 'video' ? ['videos'] : ['images'],
      videoMaxDuration: 150,
      quality: 0.85,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      const processed = processPickedAsset(result.assets[0]);
      if (processed) {
        if (mediaType === 'image') {
          openGlobalImageCropper({
            uri: processed.uri,
            title: 'Crop Photo',
            onCrop: (croppedUri) => {
              setSelectedMedia((prev) => [...prev, { ...processed, uri: croppedUri }].slice(0, 4));
            },
            onCancel: () => {
              setSelectedMedia((prev) => [...prev, processed].slice(0, 4));
            },
          });
        } else {
          setSelectedMedia((prev) => [...prev, processed].slice(0, 4));
        }
      }
    }
  };

  const handleRemoveMedia = (index: number) => {
    setSelectedMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const handlePost = async () => {
    if (!content.trim() && selectedMedia.length === 0) {
      showAlert('Empty Post', 'Please write a message or select a photo/video to share.', 'warning');
      return;
    }

    const success = await onSubmit(
      content,
      selectedMedia.map((m) => m.uri),
      visibility,
    );
    if (success) {
      setContent('');
      setSelectedMedia([]);
      setVisibility('CAMPUS');
      onClose?.();
    }
  };

  const charCount = content.length;
  const canPost = Boolean(content.trim()) || selectedMedia.length > 0;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{userInitial.toUpperCase()}</Text>
        </View>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Share with your campus
          </Text>
          <Text style={styles.headerSubtitle}>Updates, questions, photos or videos</Text>
        </View>
        {onClose && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close composer"
            onPress={onClose}
            hitSlop={10}
            style={({ pressed }) => [styles.closeBtn, pressed && styles.pressed]}>
            <Ionicons name="close" size={18} color={glass.textSecondary} />
          </Pressable>
        )}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder="What's happening on campus?"
          placeholderTextColor={glass.textMuted}
          multiline
          maxLength={2000}
          style={styles.textInput}
        />
        <Text style={styles.charCounter}>{charCount}/2000</Text>
      </View>

      {selectedMedia.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewScroll}>
          {selectedMedia.map((media, idx) => (
            <View key={media.uri + idx} style={styles.previewWrapper}>
              <Image source={{ uri: media.uri }} style={styles.previewImage} />
              {media.type === 'video' && (
                <View style={styles.videoBadgeOverlay}>
                  <Ionicons name="videocam" size={12} color={glass.onButton} />
                  <Text style={styles.videoBadgeDuration}>
                    {media.duration ? `${media.duration}s` : 'Video ≤ 150s'}
                  </Text>
                </View>
              )}
              <Pressable
                onPress={() => handleRemoveMedia(idx)}
                style={styles.removePhotoBadge}
                hitSlop={4}>
                <Ionicons name="close-circle" size={18} color={glass.danger} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}

      <View style={styles.visibilityRow}>
        {VISIBILITY_OPTIONS.map((option) => {
          const active = visibility === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Visible to ${option.label}`}
              onPress={() => setVisibility(option.id)}
              style={({ pressed }) => [styles.visibilityPill, active && styles.visibilityPillActive, pressed && styles.pressed]}>
              <Ionicons name={option.icon} size={13} color={active ? glass.chipActiveText : glass.textSecondary} />
              <Text style={[styles.visibilityText, active && styles.visibilityTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.mediaButtonColumn}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add photo or video"
            onPress={() => setShowMediaChoiceModal(true)}
            disabled={isSubmitting}
            style={({ pressed }) => [styles.photoButton, pressed && styles.pressed]}>
            <Ionicons name="images-outline" size={16} color={glass.accent} />
            <Text style={styles.photoButtonText}>Photo / Video</Text>
          </Pressable>
          <Text style={styles.attachmentMeta}>
            {selectedMedia.length}/{MAX_POST_MEDIA} attachments · Videos ≤ {MAX_VIDEO_SECONDS}s
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Post"
          onPress={handlePost}
          disabled={isSubmitting || !canPost}
          style={({ pressed }) => [styles.postButton, !canPost && styles.postButtonDisabled, pressed && styles.pressed]}>
          {canPost ? (
            <LinearGradient
              colors={glass.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
          ) : null}
          {isSubmitting ? (
            <ActivityIndicator size="small" color={glass.onButton} />
          ) : (
            <>
              <Ionicons name="paper-plane" size={14} color={canPost ? glass.onButton : glass.textMuted} />
              <Text style={[styles.postButtonText, !canPost && styles.postButtonTextDisabled]}>Post</Text>
            </>
          )}
        </Pressable>
      </View>

      {showMediaChoiceModal ? (
        <FeedGlassDialog
          visible
          onClose={() => setShowMediaChoiceModal(false)}
          title="Add media"
          subtitle={`Photos or videos up to ${MAX_VIDEO_SECONDS} seconds`}
          icon="images-outline">
          <View style={styles.choiceOptionsGrid}>
            {mediaChoices.map((choice) => (
              <Pressable
                key={choice.key}
                accessibilityRole="button"
                accessibilityLabel={choice.label}
                onPress={choice.onPress}
                style={({ pressed }) => [styles.choiceOptionItem, pressed && styles.pressed]}>
                <View style={[styles.choiceIconWrap, { backgroundColor: withAlpha(choice.tint, CHOICE_TINT_ALPHA) }]}>
                  <Ionicons name={choice.icon} size={22} color={choice.tint} />
                </View>
                <Text style={styles.choiceOptionLabel}>{choice.label}</Text>
                {choice.limited ? <Text style={styles.choiceBadge}>≤ {MAX_VIDEO_SECONDS}s</Text> : null}
              </Pressable>
            ))}
          </View>
        </FeedGlassDialog>
      ) : null}
    </View>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    card: {
      padding: 18,
    },
    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16,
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
      fontSize: 15,
      color: glass.avatarText,
    },
    headerCopy: {
      flex: 1,
      minWidth: 0,
    },
    headerTitle: {
      fontFamily: Typography.bold,
      fontSize: 17,
      color: glass.textPrimary,
    },
    headerSubtitle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 2,
    },
    closeBtn: {
      width: FEED_GLASS.closeBtnSize,
      height: FEED_GLASS.closeBtnSize,
      borderRadius: FEED_GLASS.closeBtnSize / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    inputContainer: {
      backgroundColor: glass.inputFill,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: glass.border,
      padding: 14,
      minHeight: 120,
      justifyContent: 'space-between',
    },
    textInput: {
      fontFamily: Typography.regular,
      fontSize: 14.5,
      lineHeight: 21,
      color: glass.textPrimary,
      textAlignVertical: 'top',
      minHeight: 72,
    },
    charCounter: {
      fontFamily: Typography.medium,
      fontSize: 10.5,
      color: glass.textMuted,
      alignSelf: 'flex-end',
      marginTop: 4,
    },
    previewScroll: {
      flexDirection: 'row',
      marginTop: 10,
    },
    previewWrapper: {
      position: 'relative',
      marginRight: 10,
    },
    previewImage: {
      width: 65,
      height: 65,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: glass.border,
    },
    removePhotoBadge: {
      position: 'absolute',
      top: -6,
      right: -6,
      backgroundColor: glass.canvas,
      borderRadius: 10,
    },
    videoBadgeOverlay: {
      position: 'absolute',
      bottom: 2,
      left: 2,
      right: 2,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      backgroundColor: glass.modalBackdrop,
      borderRadius: 4,
      paddingVertical: 1,
    },
    videoBadgeDuration: {
      fontFamily: Typography.bold,
      fontSize: 9,
      color: glass.onButton,
    },
    visibilityRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 16,
      marginBottom: 18,
    },
    visibilityPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingHorizontal: 12,
      paddingVertical: 7,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    visibilityPillActive: {
      backgroundColor: glass.chipActiveFill,
      borderColor: glass.chipActiveBorder,
    },
    visibilityText: {
      fontFamily: Typography.medium,
      fontSize: 12,
      color: glass.textSecondary,
    },
    visibilityTextActive: {
      fontFamily: Typography.bold,
      color: glass.chipActiveText,
    },
    bottomRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingTop: 14,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: glass.borderSoft,
    },
    mediaButtonColumn: {
      flexShrink: 1,
      alignItems: 'flex-start',
    },
    photoButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.pillFill,
      borderWidth: 1,
      borderColor: glass.pillBorder,
    },
    photoButtonText: {
      fontFamily: Typography.semiBold,
      fontSize: 12.5,
      color: glass.pillText,
    },
    attachmentMeta: {
      fontFamily: Typography.regular,
      fontSize: 10.5,
      color: glass.textMuted,
      marginTop: 6,
    },
    postButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 20,
      paddingVertical: 10,
      borderRadius: FEED_GLASS.chipRadius,
      minWidth: 88,
      overflow: 'hidden',
      boxShadow: glass.shadowFab,
    },
    postButtonDisabled: {
      backgroundColor: glass.disabledFill,
      boxShadow: 'none',
    },
    postButtonText: {
      fontFamily: Typography.bold,
      fontSize: 13.5,
      color: glass.onButton,
    },
    postButtonTextDisabled: {
      color: glass.textMuted,
    },
    pressed: {
      opacity: 0.7,
    },
    choiceOptionsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 12,
      justifyContent: 'space-between',
      padding: 18,
    },
    choiceOptionItem: {
      width: '47%',
      backgroundColor: glass.cardFill,
      borderRadius: 16,
      paddingVertical: 16,
      alignItems: 'center',
      borderWidth: 1,
      borderColor: glass.cardBorder,
    },
    choiceIconWrap: {
      width: 46,
      height: 46,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 8,
    },
    choiceOptionLabel: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.textPrimary,
    },
    choiceBadge: {
      fontFamily: Typography.bold,
      fontSize: 10,
      color: glass.accent,
      marginTop: 2,
    },
  });
}
