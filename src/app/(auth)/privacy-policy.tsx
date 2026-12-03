import React from 'react';

import { PrivacyPolicyScreen } from '@/features/auth';
import { ScreenContainer } from '@/layouts';

/**
 * Privacy Policy Screen Route (Expo Router).
 * Public auth-group route linked from the login page for Google Play compliance.
 */
export default function PrivacyPolicyRoute() {
  return (
    <ScreenContainer>
      <PrivacyPolicyScreen />
    </ScreenContainer>
  );
}
