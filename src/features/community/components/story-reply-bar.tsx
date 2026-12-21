import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withTiming } from 'react-native-reanimated';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import {
  STORY_REPLY_MAX_LENGTH,
  STORY_REPLY_SENT_NOTICE_MS,
} from '@/features/community/constants/community.constants';
import { FEED_GLASS } from '@/features/community/constants/feed-glass.constants';
import { storyReplyFormSchema } from '@/features/community/schemas/story.schema';
import { firstIssueMessage } from '@/lib/validation/field-errors';
import { useColors, useThemedStyles } from '@/theme/app-theme';

type StoryReplyBarProps = {
  authorName: string;
  isLiked: boolean;
  onToggleLike: () => void;
  onSend: (message: string) => Promise<boolean>;
  onFocusChange: (focused: boolean) => void;
};

const HEART_POP_SCALE = 1.3;
const HEART_POP_MS = 120;

/** Instagram-style footer on someone else's story: message the author, or like the story. */
export function StoryReplyBar({ authorName, isLiked, onToggleLike, onSend, onFocusChange }: StoryReplyBarProps) {
  const styles = useThemedStyles(createStyles);
  const glass = useColors().campusGlass;
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [notice, setNotice] = useState<{ tone: 'sent' | 'error'; text: string } | null>(null);
  const heartScale = useSharedValue(1);
  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: heartScale.get() }] }));

  const onFocusChangeRef = useRef(onFocusChange);
  useEffect(() => {
    onFocusChangeRef.current = onFocusChange;
  }, [onFocusChange]);
  // Moving to another story remounts this bar without a blur event, so release the typing pause here.
  useEffect(() => () => onFocusChangeRef.current(false), []);

  useEffect(() => {
    if (notice?.tone !== 'sent') return;
    const timer = setTimeout(() => setNotice(null), STORY_REPLY_SENT_NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleLikePress = () => {
    heartScale.set(
      withSequence(withTiming(HEART_POP_SCALE, { duration: HEART_POP_MS }), withTiming(1, { duration: HEART_POP_MS })),
    );
    onToggleLike();
  };

  const handleSend = async () => {
    const parsed = storyReplyFormSchema.safeParse({ message });
    if (!parsed.success) {
      setNotice({ tone: 'error', text: firstIssueMessage(parsed.error) });
      return;
    }
    setIsSending(true);
    setNotice(null);
    const sent = await onSend(parsed.data.message);
    setIsSending(false);
    if (sent) {
      setMessage('');
      setNotice({ tone: 'sent', text: `Message sent to ${authorName}` });
    } else {
      setNotice({ tone: 'error', text: 'Could not send your message. Please try again.' });
    }
  };

  const canSend = message.trim().length > 0 && !isSending;

  return (
    <View style={styles.container}>
      {notice ? (
        <Text style={[styles.notice, notice.tone === 'error' && styles.noticeError]} accessibilityLiveRegion="polite">
          {notice.text}
        </Text>
      ) : null}
      <View style={styles.row}>
        <View style={styles.inputShell}>
          <TextInput
            value={message}
            onChangeText={setMessage}
            placeholder={`Reply to ${authorName}…`}
            placeholderTextColor={glass.onImageMuted}
            maxLength={STORY_REPLY_MAX_LENGTH}
            style={styles.input}
            returnKeyType="send"
            onSubmitEditing={handleSend}
            onFocus={() => onFocusChange(true)}
            onBlur={() => onFocusChange(false)}
            accessibilityLabel={`Send a message to ${authorName}`}
          />
        </View>
        {canSend || isSending ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send message"
            onPress={handleSend}
            disabled={!canSend}
            hitSlop={10}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            {isSending ? (
              <ActivityIndicator size="small" color={glass.onImage} />
            ) : (
              <Ionicons name="paper-plane" size={22} color={glass.onImage} />
            )}
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={isLiked ? 'Unlike story' : 'Like story'}
            accessibilityState={{ selected: isLiked }}
            onPress={handleLikePress}
            hitSlop={10}
            style={({ pressed }) => [styles.iconButton, pressed && styles.pressed]}>
            <Animated.View style={heartStyle}>
              <Ionicons name={isLiked ? 'heart' : 'heart-outline'} size={28} color={isLiked ? glass.like : glass.onImage} />
            </Animated.View>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const ICON_BUTTON_SIZE = 44;

function createStyles(Colors: ColorTokens) {
  const glass = Colors.campusGlass;
  return StyleSheet.create({
    container: {
      width: '100%',
      gap: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    inputShell: {
      flex: 1,
      borderRadius: FEED_GLASS.chipRadius + 4,
      borderWidth: 1,
      borderColor: glass.onImageMuted,
      paddingHorizontal: 16,
      minHeight: ICON_BUTTON_SIZE,
      justifyContent: 'center',
    },
    input: {
      fontFamily: Typography.regular,
      fontSize: 14.5,
      color: glass.onImage,
      paddingVertical: 10,
    },
    iconButton: {
      width: ICON_BUTTON_SIZE,
      height: ICON_BUTTON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    notice: {
      alignSelf: 'center',
      fontFamily: Typography.medium,
      fontSize: 12.5,
      color: glass.onImage,
      backgroundColor: glass.modalBackdrop,
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: FEED_GLASS.chipRadius,
      overflow: 'hidden',
    },
    noticeError: {
      color: glass.danger,
    },
    pressed: {
      opacity: 0.7,
    },
  });
}
