import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import { FeedGlassDialog } from '@/features/community/components/feed-glass-dialog';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { useStoryViewers } from '@/features/community/hooks/use-story-viewers';
import { formatStoryAge, initialOf } from '@/features/community/utils/story-utils';
import { profilePhotoUri } from '@/lib/api/media-upload';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type StoryViewersSheetProps = {
  storyId: string;
  viewCount: number;
  likeCount: number;
  onClose: () => void;
};

const SHEET_HEIGHT = '60%';

export function StoryViewersSheet({ storyId, viewCount, likeCount, onClose }: StoryViewersSheetProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;
  const imageSource = useAuthedImageSource();
  const viewers = useStoryViewers(storyId);
  const items = viewers.data ?? [];

  const renderStatus = () => {
    if (viewers.isLoading) {
      return <ActivityIndicator style={styles.status} size="small" color={glass.accent} />;
    }
    if (viewers.error) {
      return (
        <View style={styles.status}>
          <Text style={styles.statusText}>{viewers.error}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Try again"
            onPress={viewers.refetch}
            hitSlop={8}
            style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={styles.status}>
        <Text style={styles.statusText}>No one has viewed this story yet.</Text>
      </View>
    );
  };

  return (
    <FeedGlassDialog
      visible
      onClose={onClose}
      title="Story viewers"
      subtitle={`Seen by ${viewCount} ${viewCount === 1 ? 'person' : 'people'} · ${likeCount} ${likeCount === 1 ? 'like' : 'likes'}`}
      icon="eye-outline"
      height={SHEET_HEIGHT}>
      <FlatList
        data={items}
        keyExtractor={(viewer) => viewer.userId}
        contentContainerStyle={styles.list}
        ListEmptyComponent={renderStatus()}
        renderItem={({ item }) => {
          const photo = profilePhotoUri(item.photoKey);
          return (
            <View style={styles.row}>
              <View style={styles.avatar}>
                {photo ? (
                  <Image source={imageSource(photo)} style={styles.avatarImage} contentFit="cover" cachePolicy="memory-disk" />
                ) : (
                  <Text style={styles.avatarText}>{initialOf(item.name)}</Text>
                )}
              </View>
              <View style={styles.rowCopy}>
                <Text style={styles.name} numberOfLines={1}>
                  {item.name}
                </Text>
                {item.handle ? (
                  <Text style={styles.handle} numberOfLines={1}>
                    {item.handle}
                  </Text>
                ) : null}
              </View>
              {item.hasLiked ? (
                <Ionicons name="heart" size={16} color={glass.like} accessibilityLabel="Liked your story" />
              ) : null}
              <Text style={styles.age}>{formatStoryAge(item.viewedAt)}</Text>
            </View>
          );
        }}
      />
    </FeedGlassDialog>
  );
}

const AVATAR_SIZE = 38;

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    list: {
      paddingHorizontal: 18,
      paddingBottom: 18,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: glass.borderSoft,
    },
    avatar: {
      width: AVATAR_SIZE,
      height: AVATAR_SIZE,
      borderRadius: AVATAR_SIZE / 2,
      overflow: 'hidden',
      backgroundColor: glass.avatarFill,
      borderWidth: 1,
      borderColor: glass.avatarBorder,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 14,
      color: glass.avatarText,
    },
    rowCopy: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      fontFamily: Typography.semiBold,
      fontSize: 14,
      color: glass.textPrimary,
    },
    handle: {
      fontFamily: Typography.regular,
      fontSize: 12,
      color: glass.textSecondary,
      marginTop: 1,
    },
    age: {
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: glass.textMuted,
    },
    status: {
      paddingVertical: 32,
      alignItems: 'center',
    },
    statusText: {
      fontFamily: Typography.regular,
      fontSize: 13,
      color: glass.textSecondary,
      textAlign: 'center',
    },
    retryButton: {
      marginTop: 12,
      paddingHorizontal: 16,
      paddingVertical: 8,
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
    pressed: {
      opacity: 0.75,
    },
  });
}
