import React from 'react';

import { InboxScreen } from '@/features/chat';
import { ScreenContainer } from '@/layouts';

export default function MessagesRoute() {
  return (
    <ScreenContainer scrollable={false}>
      <InboxScreen />
    </ScreenContainer>
  );
}
