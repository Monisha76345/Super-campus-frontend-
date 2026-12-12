import React from 'react';

import { ServicesScreen } from '@/features/campus';
import { ScreenContainer } from '@/layouts';

export default function ServicesRoute() {
  return (
    <ScreenContainer scrollable={false}>
      <ServicesScreen />
    </ScreenContainer>
  );
}
