import React from 'react';

import { DeleteAccountScreen } from '@/features/profile';
import { ScreenContainer } from '@/layouts';

export default function DeleteAccountRoute() {
  return (
    <ScreenContainer scrollable={false}>
      <DeleteAccountScreen />
    </ScreenContainer>
  );
}
