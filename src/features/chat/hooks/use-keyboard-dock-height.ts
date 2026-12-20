import { useEffect, useRef, useState } from 'react';
import { Dimensions, Keyboard, Platform } from 'react-native';

import { KEYBOARD_RESIZE_SHARE } from '@/features/chat/constants/inbox-glass.constants';
import type { KeyboardDockState } from '@/features/chat/types/chat.types';

/**
 * Android chat composer dock: how far above the screen bottom to pin the input.
 * iOS returns dockHeight 0 — use KeyboardAvoidingView there instead.
 */
export function useKeyboardDockHeight(): KeyboardDockState {
  const [dockHeight, setDockHeight] = useState(0);
  const [visible, setVisible] = useState(false);
  const baselineWindowHeight = useRef(Dimensions.get('window').height);
  const dockedRef = useRef(false);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setVisible(true);

      if (Platform.OS === 'ios') {
        setDockHeight(0);
        return;
      }

      const windowHeight = Dimensions.get('window').height;
      const overlap = Math.round(windowHeight - event.endCoordinates.screenY);
      const reported = Math.round(event.endCoordinates.height);
      const covered = Math.max(0, overlap > 0 ? overlap : reported);

      const shrunkBy = Math.max(0, baselineWindowHeight.current - windowHeight);
      if (covered > 0 && shrunkBy >= covered * KEYBOARD_RESIZE_SHARE) {
        dockedRef.current = false;
        setDockHeight(0);
        return;
      }

      dockedRef.current = covered > 0;
      setDockHeight(covered);
    });

    const hideSub = Keyboard.addListener(hideEvent, () => {
      dockedRef.current = false;
      setVisible(false);
      setDockHeight(0);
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

  return { dockHeight, visible };
}
