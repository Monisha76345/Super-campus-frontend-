import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { useMemo, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Image,
  Platform,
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
import {
  MAX_POST_MEDIA,
  MAX_POST_VIDEO_SECONDS,
  MAX_STORY_MEDIA,
  MAX_STORY_VIDEO_SECONDS,
  POST_CONTENT_MAX_LENGTH,
  STORY_CAPTION_MAX_LENGTH,
  STORY_CROP_ASPECT,
} from '@/features/community/constants/community.constants';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import type {
  ComposerMediaItem,
  ComposerMode,
  CreateStoryForm,
  FeedIconName,
  PostVisibility,
} from '@/features/community/types/community.types';
import { storyMediaTypeOf } from '@/features/community/utils/story-utils';
import { useAppTheme } from '@/theme/app-theme';

const CHOICE_TINT_ALPHA = 0.15;
const MS_DURATION_THRESHOLD = 1000;

const VISIBILITY_OPTIONS: { id: PostVisibility; label: string; icon: FeedIconName }[] = [
  { id: 'ONLY_ME', label: 'Only me', icon: 'lock-closed-outline' },
  { id: 'CAMPUS', label: 'Campus', icon: 'school-outline' },
  { id: 'PUBLIC', label: 'Public', icon: 'globe-outline' },
];

const MODE_OPTIONS: { id: ComposerMode; label: string; icon: FeedIconName }[] = [
  { id: 'post', label: 'Post', icon: 'create-outline' },
  { id: 'story', label: 'Story', icon: 'aperture-outline' },
];

type PostComposerProps = {
  userInitial?: string;
  isSubmitting?: boolean;
  initialMode?: ComposerMode;
  onClose?: () => void;
  onSubmit: (content: string, mediaUrls: string[], visibility: PostVisibility) => Promise<boolean>;
  onSubmitStory: (story: CreateStoryForm) => Promise<boolean>;
};

const fitsStory = (media: ComposerMediaItem) =>
  media.type !== 'video' || !media.duration || media.duration <= MAX_STORY_VIDEO_SECONDS;

export function PostComposer({
  userInitial = 'U',
  isSubmitting = false,
  initialMode = 'post',
  onClose,
  onSubmit,
  onSubmitStory,
}: PostComposerProps) {
  const { colors: Colors } = useAppTheme();
  const { showAlert } = useAppAlert();
  const glass = Colors.campusGlass;
  const styles = useMemo(() => createStyles(Colors), [Colors]);

  const [mode, setMode] = useState<ComposerMode>(initialMode);
  const isStory = mode === 'story';
  const maxMedia = isStory ? MAX_STORY_MEDIA : MAX_POST_MEDIA;
  const maxVideoSeconds = isStory ? MAX_STORY_VIDEO_SECONDS : MAX_POST_VIDEO_SECONDS;
  const maxTextLength = isStory ? STORY_CAPTION_MAX_LENGTH : POST_CONTENT_MAX_LENGTH;
  const cropAspect = isStory ? STORY_CROP_ASPECT : undefined;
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
  const [selectedMedia, setSelectedMedia] = useState<ComposerMediaItem[]>([]);
  const [showMediaChoiceModal, setShowMediaChoiceModal] = useState(false);

  const addMedia = (items: ComposerMediaItem[]) => {
    setSelectedMedia((prev) => [...prev, ...items].slice(0, maxMedia));
  };

  const handleModeChange = (next: ComposerMode) => {
    if (next === mode) return;
    setMode(next);
    if (next === 'story') {
      setSelectedMedia((prev) => prev.filter(fitsStory).slice(0, MAX_STORY_MEDIA));
      setContent((prev) => prev.slice(0, STORY_CAPTION_MAX_LENGTH));
    }
  };

  const processPickedAsset = (asset: ImagePicker.ImagePickerAsset): ComposerMediaItem | null => {
    const isVideo =
      asset.type === 'video' ||
      (asset.mimeType && asset.mimeType.startsWith('video/')) ||
      /\.(mp4|mov|m4v|webm)$/i.test(asset.uri);

    let durationSec: number | undefined;
    if (asset.duration) {
      // expo-image-picker reports milliseconds on some platforms and seconds on others.
      durationSec =
        asset.duration > MS_DURATION_THRESHOLD
          ? Math.round(asset.duration / MS_DURATION_THRESHOLD)
          : Math.round(asset.duration);
      if (isVideo && durationSec > maxVideoSeconds) {
        showAlert(
          'Video Too Long',
          `Selected video is ${durationSec}s. ${isStory ? 'Stories' : 'Posts'} allow videos up to ${maxVideoSeconds} seconds.`,
          'warning',
        );
        return null;
      }
    }

    return {
      uri: asset.uri,
      type: isVideo ? 'video' : 'image',
      duration: durationSec,
    };
  };

  const showLimitReached = () => {
    showAlert(
      'Limit Reached',
      isStory ? 'A story holds one photo or video.' : `You can attach up to ${MAX_POST_MEDIA} photos or videos.`,
      'warning',
    );
  };

  const handlePickFromGallery = async (mediaType: 'image' | 'video') => {
    setShowMediaChoiceModal(false);
    if (Platform.OS === 'ios') {
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
    if (selectedMedia.length >= maxMedia) {
      showLimitReached();
      return;
    }

    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      showAlert('Permission Needed', 'Please allow photo/video access in device settings.', 'warning');
      return;
    }

    const remainingSlots = maxMedia - selectedMedia.length;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: mediaType === 'video' ? ['videos'] : ['images'],
      allowsMultipleSelection: remainingSlots > 1,
      selectionLimit: remainingSlots,
      videoMaxDuration: maxVideoSeconds,
      quality: 0.85,
    });

    if (!result.canceled && result.assets) {
      const items: ComposerMediaItem[] = [];
      for (const asset of result.assets) {
        const processed = processPickedAsset(asset);
        if (processed) items.push(processed);
      }
      if (mediaType === 'video' || items.length === 0) {
        // Videos go straight through — no crop
        addMedia(items);
      } else {
        if (Platform.OS === 'ios') {
          await new Promise((resolve) => setTimeout(resolve, 350));
        }
        // Images: crop each one sequentially before adding
        const cropNext = (index: number, cropped: ComposerMediaItem[]) => {
          if (index >= items.length) {
            addMedia(cropped);
            return;
          }
          const item = items[index];
          openGlobalImageCropper({
            uri: item.uri,
            title: 'Crop Photo',
            aspect: cropAspect,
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
    if (Platform.OS === 'ios') {
      await new Promise((resolve) => setTimeout(resolve, 350));
    }
    if (selectedMedia.length >= maxMedia) {
      showLimitReached();
      return;
    }

    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      showAlert('Permission Needed', 'Please allow camera access in device settings.', 'warning');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: mediaType === 'video' ? ['videos'] : ['images'],
      videoMaxDuration: maxVideoSeconds,
      quality: 0.85,
    });

    if (!result.canceled && result.assets && result.assets[0]) {
      const processed = processPickedAsset(result.assets[0]);
      if (processed) {
        if (mediaType === 'image') {
          if (Platform.OS === 'ios') {
            await new Promise((resolve) => setTimeout(resolve, 350));
          }
          openGlobalImageCropper({
            uri: processed.uri,
            title: 'Crop Photo',
            aspect: cropAspect,
            onCrop: (croppedUri) => {
              addMedia([{ ...processed, uri: croppedUri }]);
            },
            onCancel: () => {
              addMedia([processed]);
            },
          });
        } else {
          addMedia([processed]);
        }
      }
    }
  };

  const handleRemoveMedia = (index: number) => {
    setSelectedMedia((prev) => prev.filter((_, i) => i !== index));
  };

  const resetAndClose = () => {
    setContent('');
    setSelectedMedia([]);
    setVisibility('CAMPUS');
    onClose?.();
  };

  const handleShareStory = async () => {
    const media = selectedMedia[0];
    if (!media) {
      showAlert('Add a Photo or Video', 'Pick a photo or video to share as your story.', 'warning');
      return;
    }
    const success = await onSubmitStory({
      mediaUri: media.uri,
      mediaType: storyMediaTypeOf(media),
      caption: content,
      visibility,
    });
    if (success) resetAndClose();
  };

  const handlePost = async () => {
    if (isStory) {
      await handleShareStory();
      return;
    }
    if (!content.trim() && selectedMedia.length === 0) {
      showAlert('Empty Post', 'Please write a message or select a photo/video to share.', 'warning');
      return;
    }

    const success = await onSubmit(
      content,
      selectedMedia.map((m) => m.uri),
      visibility,
    );
    if (success) resetAndClose();
  };

  const charCount = content.length;
  const canPost = isStory ? selectedMedia.length === MAX_STORY_MEDIA : Boolean(content.trim()) || selectedMedia.length > 0;

  return (
    <View style={styles.card}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        bounces={false}
        showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>{userInitial.toUpperCase()}</Text>
        </View>
        <View style={styles.headerCopy}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            {isStory ? 'Share a story' : 'Share with your campus'}
          </Text>
          <Text style={styles.headerSubtitle}>
            {isStory ? 'One photo or video · disappears after 24 hours' : 'Updates, questions, photos or videos'}
          </Text>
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

      <View style={styles.modeRow} accessibilityRole="tablist">
        {MODE_OPTIONS.map((option) => {
          const active = mode === option.id;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={`Create a ${option.label.toLowerCase()}`}
              onPress={() => handleModeChange(option.id)}
              disabled={isSubmitting}
              hitSlop={6}
              style={({ pressed }) => [styles.modeTab, active && styles.modeTabActive, pressed && styles.pressed]}>
              {active ? (
                <LinearGradient
                  colors={glass.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFill}
                  pointerEvents="none"
                />
              ) : null}
              <Ionicons name={option.icon} size={15} color={active ? glass.onButton : glass.textSecondary} />
              <Text style={[styles.modeTabText, active && styles.modeTabTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <View style={[styles.inputContainer, isStory && styles.inputContainerCompact]}>
        <TextInput
          value={content}
          onChangeText={setContent}
          placeholder={isStory ? 'Add a caption (optional)' : "What's happening on campus?"}
          placeholderTextColor={glass.textMuted}
          multiline
          maxLength={maxTextLength}
          style={[styles.textInput, isStory && styles.textInputCompact]}
        />
        <Text style={styles.charCounter}>
          {charCount}/{maxTextLength}
        </Text>
      </View>

      {selectedMedia.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewScroll}>
          {selectedMedia.map((media, idx) => (
            <View key={media.uri + idx} style={styles.previewWrapper}>
              <Image source={{ uri: media.uri }} style={isStory ? styles.previewImageStory : styles.previewImage} />
              {media.type === 'video' && (
                <View style={styles.videoBadgeOverlay}>
                  <Ionicons name="videocam" size={12} color={glass.onButton} />
                  <Text style={styles.videoBadgeDuration}>
                    {media.duration ? `${media.duration}s` : `Video ≤ ${maxVideoSeconds}s`}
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
            {selectedMedia.length}/{maxMedia} {isStory ? 'story media' : 'attachments'} · Videos ≤ {maxVideoSeconds}s
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={isStory ? 'Share story' : 'Post'}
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
              <Ionicons
                name={isStory ? 'aperture' : 'paper-plane'}
                size={14}
                color={canPost ? glass.onButton : glass.textMuted}
              />
              <Text style={[styles.postButtonText, !canPost && styles.postButtonTextDisabled]}>
                {isStory ? 'Share story' : 'Post'}
              </Text>
            </>
          )}
        </Pressable>
      </View>
      </ScrollView>

      {showMediaChoiceModal ? (
        <FeedGlassDialog
          visible
          useModal
          onClose={() => setShowMediaChoiceModal(false)}
          title="Add media"
          subtitle={`Photos or videos up to ${maxVideoSeconds} seconds`}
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
                {choice.limited ? <Text style={styles.choiceBadge}>≤ {maxVideoSeconds}s</Text> : null}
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
    modeRow: {
      flexDirection: 'row',
      gap: 8,
      padding: 4,
      marginBottom: 14,
      borderRadius: FEED_GLASS.chipRadius,
      backgroundColor: glass.chipFill,
      borderWidth: 1,
      borderColor: glass.borderSoft,
    },
    modeTab: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingVertical: 8,
      borderRadius: FEED_GLASS.chipRadius - 4,
      overflow: 'hidden',
    },
    modeTabActive: {
      boxShadow: glass.shadowFab,
    },
    modeTabText: {
      fontFamily: Typography.semiBold,
      fontSize: 13,
      color: glass.textSecondary,
    },
    modeTabTextActive: {
      fontFamily: Typography.bold,
      color: glass.onButton,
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
    inputContainerCompact: {
      minHeight: 72,
    },
    textInputCompact: {
      minHeight: 36,
    },
    previewImageStory: {
      width: 72,
      height: 128,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: glass.border,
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
