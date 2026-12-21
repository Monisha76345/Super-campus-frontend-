import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { useAuthedImageSource } from '@/features/auth';
import { STORY_RING } from '@/features/community/constants/community.constants';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type StoryRingState = 'unseen' | 'seen' | 'empty';

type StoryAvatarProps = {
  label: string;
  initial: string;
  avatarUri: string | null;
  ringState: StoryRingState;
  showAddBadge?: boolean;
  accessibilityLabel: string;
  onPress: () => void;
  onAddPress?: () => void;
};

const OUTER_SIZE = STORY_RING.avatarSize + 2 * (STORY_RING.ringWidth + STORY_RING.ringGap);

export function StoryAvatar({
  label,
  initial,
  avatarUri,
  ringState,
  showAddBadge = false,
  accessibilityLabel,
  onPress,
  onAddPress,
}: StoryAvatarProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;
  const imageSource = useAuthedImageSource();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.item, pressed && styles.pressed]}>
      <View style={styles.ringBox}>
        {ringState === 'unseen' ? (
          <LinearGradient
            colors={glass.buttonGradient}
            start={{ x: 0, y: 1 }}
            end={{ x: 1, y: 0 }}
            style={styles.ringFill}
            pointerEvents="none"
          />
        ) : (
          <View style={[styles.ringFill, ringState === 'seen' ? styles.ringSeen : styles.ringEmpty]} />
        )}
        <View style={styles.avatarGap}>
          <View style={styles.avatar}>
            {avatarUri ? (
              <Image source={imageSource(avatarUri)} style={styles.avatarImage} contentFit="cover" cachePolicy="memory-disk" />
            ) : (
              <Text style={styles.avatarText}>{initial}</Text>
            )}
          </View>
        </View>
        {showAddBadge ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add to your story"
            onPress={onAddPress ?? onPress}
            hitSlop={8}
            style={styles.addBadge}>
            <LinearGradient
              colors={glass.buttonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            />
            <Ionicons name="add" size={14} color={glass.onButton} />
          </Pressable>
        ) : null}
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    item: {
      width: STORY_RING.itemWidth,
      alignItems: 'center',
    },
    pressed: {
      opacity: 0.75,
    },
    ringBox: {
      width: OUTER_SIZE,
      height: OUTER_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    ringFill: {
      ...StyleSheet.absoluteFill,
      borderRadius: OUTER_SIZE / 2,
    },
    ringSeen: {
      borderWidth: 1.5,
      borderColor: glass.borderSoft,
    },
    ringEmpty: {
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: glass.accent,
    },
    avatarGap: {
      width: STORY_RING.avatarSize + 2 * STORY_RING.ringGap,
      height: STORY_RING.avatarSize + 2 * STORY_RING.ringGap,
      borderRadius: (STORY_RING.avatarSize + 2 * STORY_RING.ringGap) / 2,
      backgroundColor: glass.canvas,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatar: {
      width: STORY_RING.avatarSize,
      height: STORY_RING.avatarSize,
      borderRadius: STORY_RING.avatarSize / 2,
      overflow: 'hidden',
      backgroundColor: glass.avatarFill,
      alignItems: 'center',
      justifyContent: 'center',
    },
    avatarImage: {
      width: '100%',
      height: '100%',
    },
    avatarText: {
      fontFamily: Typography.bold,
      fontSize: 20,
      color: glass.avatarText,
    },
    addBadge: {
      position: 'absolute',
      right: 2,
      bottom: 2,
      width: STORY_RING.addBadgeSize,
      height: STORY_RING.addBadgeSize,
      borderRadius: STORY_RING.addBadgeSize / 2,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: glass.canvas,
    },
    label: {
      marginTop: 5,
      maxWidth: STORY_RING.itemWidth,
      fontFamily: Typography.medium,
      fontSize: 11.5,
      color: glass.textSecondary,
      textAlign: 'center',
    },
  });
}
