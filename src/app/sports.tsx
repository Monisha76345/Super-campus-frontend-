import React from 'react';

import { SportsScreen } from '@/features/sports';
import { ScreenContainer } from '@/layouts';

export default function SportsRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <SportsScreen />
    </ScreenContainer>
  );
}
