import { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, Platform } from 'react-native';

import { KEYBOARD_RESIZE_SHARE } from '@/features/chat/constants/inbox-glass.constants';
import type { KeyboardDockState } from '@/features/chat/types/chat.types';

/**
 * Android chat composer dock: how far above the screen bottom to pin the input.
 * iOS returns dockHeight 0 — use KeyboardAvoidingView there instead.
 *
 * Android reports keyboard height minus the navigation bar inset, but the edge-to-edge root view
 * extends behind the navigation bar, so `bottomInset` is added back to clear the keyboard fully.
 */
export function useKeyboardDockHeight(bottomInset: number): KeyboardDockState {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [visible, setVisible] = useState(false);
  const baselineWindowHeight = useRef(Dimensions.get('window').height);
  const dockedRef = useRef(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setVisible(true);

      if (Platform.OS === 'ios') {
        setKeyboardHeight(0);
        return;
      }

      const windowHeight = Dimensions.get('window').height;
      const reported = Math.max(0, Math.round(event.endCoordinates.height));

      const shrunkBy = Math.max(0, baselineWindowHeight.current - windowHeight);
      if (reported > 0 && shrunkBy >= reported * KEYBOARD_RESIZE_SHARE) {
        dockedRef.current = false;
        setKeyboardHeight(0);
        return;
      }

      dockedRef.current = reported > 0;
      setKeyboardHeight(reported);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      dockedRef.current = false;
      setVisible(false);
      setKeyboardHeight(0);
      baselineWindowHeight.current = Dimensions.get('window').height;
    });

    const dimSub = Dimensions.addEventListener('change', () => {
      if (!dockedRef.current) {
        baselineWindowHeight.current = Dimensions.get('window').height;
      }
    });

    return () => {
      showSub.remove();
      hideSub.remove();
      dimSub.remove();
    };
  }, []);

  const dockHeight = keyboardHeight > 0 ? keyboardHeight + Math.round(bottomInset) : 0;
  return { dockHeight, visible };
}
