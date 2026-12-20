import { useCallback, useMemo, useRef, useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type TextLayoutEvent,
  type TextStyle,
} from 'react-native';

import type { ColorTokens } from '@/constants/colors';
import { Typography } from '@/constants/fonts';
import { MESSAGE_TIME_SLOT_WIDTH } from '@/features/chat/constants/inbox-glass.constants';
import type { MessageLineMetrics } from '@/features/chat/types/chat.types';
import { useColors } from '@/theme/app-theme';

type MessageBubbleCaptionProps = {
  content: string;
  time: string;
  textStyle: StyleProp<TextStyle>;
  timeStyle: StyleProp<TextStyle>;
};

/**
 * Short one-line messages: time sits beside the text.
 * Long / multi-line messages: time sits below on the right.
 */
export function MessageBubbleCaption({ content, time, textStyle, timeStyle }: MessageBubbleCaptionProps) {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [placeBelow, setPlaceBelow] = useState(false);
  const rowWidthRef = useRef(0);
  const linesRef = useRef<MessageLineMetrics | null>(null);

  const applyPlacement = useCallback(() => {
    const boxWidth = rowWidthRef.current;
    const lines = linesRef.current;
    if (boxWidth <= 0 || !lines) return;

    if (lines.lineCount > 1) {
      setPlaceBelow(true);
      return;
    }

    setPlaceBelow(lines.firstLineWidth + MESSAGE_TIME_SLOT_WIDTH > boxWidth);
  }, []);

  const handleLayout = (event: LayoutChangeEvent) => {
    rowWidthRef.current = event.nativeEvent.layout.width;
    applyPlacement();
  };

  const handleTextLayout = (event: TextLayoutEvent) => {
    const { lines } = event.nativeEvent;
    linesRef.current = { lineCount: lines.length, firstLineWidth: lines[0]?.width ?? 0 };
    applyPlacement();
  };

  if (placeBelow) {
    return (
      <View style={styles.stacked} onLayout={handleLayout}>
        <Text style={textStyle} onTextLayout={handleTextLayout}>
          {content}
        </Text>
        <Text style={[styles.timeBase, styles.timeBelow, timeStyle]}>{time}</Text>
      </View>
    );
  }

  return (
    <View style={styles.inlineRow} onLayout={handleLayout}>
      <Text style={[textStyle, styles.inlineText]} onTextLayout={handleTextLayout}>
        {content}
      </Text>
      <Text style={[styles.timeBase, styles.timeBeside, timeStyle]}>{time}</Text>
    </View>
  );
}

const createStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    inlineRow: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      flexWrap: 'nowrap',
      maxWidth: '100%',
    },
    inlineText: {
      flexShrink: 1,
    },
    stacked: {
      maxWidth: '100%',
    },
    timeBase: {
      fontFamily: Typography.regular,
      fontSize: 11,
      lineHeight: 14,
      color: colors.chatGlass.textMuted,
    },
    timeBeside: {
      marginLeft: 8,
      marginBottom: 1,
      flexShrink: 0,
    },
    timeBelow: {
      alignSelf: 'flex-end',
      marginTop: 6,
    },
  });
