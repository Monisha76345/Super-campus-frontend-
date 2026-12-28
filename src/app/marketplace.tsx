import React from 'react';

import { MarketplaceScreen } from '@/features/marketplace';
import { ScreenContainer } from '@/layouts';

export default function MarketplaceRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <MarketplaceScreen />
    </ScreenContainer>
  );
}
