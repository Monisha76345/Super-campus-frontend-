import { Platform } from 'react-native';

import { INBOX_GLASS } from '@/features/chat/constants/inbox-glass.constants';

/** Android's blur renders weaker than iOS at the same intensity, so it gets a higher value. */
export function glassBlurIntensity(ratio = 1): number {
  const base = Platform.OS === 'ios' ? INBOX_GLASS.blurIntensityIos : INBOX_GLASS.blurIntensityAndroid;
  return Math.round(base * ratio);
}
