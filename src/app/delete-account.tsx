import React from 'react';

import { DeleteAccountScreen } from '@/features/profile/components/DeleteAccountScreen';
import { ScreenContainer } from '@/layouts';

export default function DeleteAccountRoute() {
  return (
    <ScreenContainer>
      <DeleteAccountScreen />
    </ScreenContainer>
  );
}
