import React from 'react';

import { OutpassScreen } from '@/features/outpass';
import { ScreenContainer } from '@/layouts';

export default function OutpassRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <OutpassScreen />
    </ScreenContainer>
  );
}
