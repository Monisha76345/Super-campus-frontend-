import React from 'react';

import { FoodScreen } from '@/features/food';
import { ScreenContainer } from '@/layouts';

export default function FoodRoute() {
  return (
    <ScreenContainer scrollable={false} variant="glass">
      <FoodScreen />
    </ScreenContainer>
  );
}
