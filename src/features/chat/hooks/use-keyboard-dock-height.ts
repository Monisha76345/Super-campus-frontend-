import { useEffect, useRef, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

import { KEYBOARD_RESIZE_SHARE } from '@/features/chat/constants/inbox-glass.constants';
import type { KeyboardDockState } from '@/features/chat/types/chat.types';

/**
 * Android chat composer dock: how far above the screen bottom to pin the input.
 * iOS returns dockHeight 0 — use KeyboardAvoidingView there instead.
 *
 * Uses the actual root container height (from `onLayout`) rather than `Dimensions.get('window')`,
 * because on Android (Expo Go / edge-to-edge / New Architecture) `Dimensions` may not shrink when
 * `adjustResize` resizes the root view, which previously caused a double keyboard gap.
 */
export function useKeyboardDockHeight(bottomInset: number, containerHeight = 0): KeyboardDockState {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [visible, setVisible] = useState(false);
  const baselineHeightRef = useRef(0);
  const currentHeightRef = useRef(0);
  const rawKeyboardHeightRef = useRef(0);
  const isOpenRef = useRef(false);

  const recomputeDock = () => {
    if (Platform.OS === 'ios' || !isOpenRef.current) {
      setKeyboardHeight(0);
      return;
    }

    const reported = rawKeyboardHeightRef.current;
    if (reported <= 0) {
      setKeyboardHeight(0);
      return;
    }

    const baseline = baselineHeightRef.current;
    const current = currentHeightRef.current;
    const shrunkBy = baseline > 0 && current > 0 ? Math.max(0, baseline - current) : 0;

    // If Android already resized the root view to accommodate the keyboard, do NOT add extra offset.
    if (shrunkBy >= reported * KEYBOARD_RESIZE_SHARE) {
      setKeyboardHeight(0);
      return;
    }

    setKeyboardHeight(reported);
  };

  // Track root view height changes: update baseline when closed, recompute offset when open.
  useEffect(() => {
    if (containerHeight <= 0) return;
    currentHeightRef.current = containerHeight;
    if (!isOpenRef.current) {
      baselineHeightRef.current = containerHeight;
    } else if (Platform.OS === 'android') {
      recomputeDock();
    }
  }, [containerHeight]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      isOpenRef.current = true;
      setVisible(true);

      if (Platform.OS === 'ios') {
        rawKeyboardHeightRef.current = 0;
        setKeyboardHeight(0);
        return;
      }

      rawKeyboardHeightRef.current = Math.max(0, Math.round(event.endCoordinates.height));
      recomputeDock();
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      isOpenRef.current = false;
      rawKeyboardHeightRef.current = 0;
      setVisible(false);
      setKeyboardHeight(0);
      if (currentHeightRef.current > 0) {
        baselineHeightRef.current = currentHeightRef.current;
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const dockHeight = keyboardHeight > 0 ? keyboardHeight + Math.round(bottomInset) : 0;
  return { dockHeight, visible };
}
