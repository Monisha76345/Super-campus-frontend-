import React from 'react';

import { ScanScreen } from '@/features/services';
import { ScreenContainer } from '@/layouts';

export default function ScanRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <ScanScreen />
    </ScreenContainer>
  );
}
