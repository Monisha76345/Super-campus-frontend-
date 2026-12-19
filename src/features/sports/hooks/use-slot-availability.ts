import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { sportsApi } from '@/features/sports/api/sports-api';
import type { SlotAvailabilityResponse } from '@/features/sports/types/sports.types';
import { fallbackSlotAvailability } from '@/features/sports/utils/sports-fallbacks';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Slot grid for one court on one day; `null` facility skips loading. */
export function useSlotAvailability(
  facilityId: string | null,
  date: string,
): AsyncResource<SlotAvailabilityResponse> {
  const load = useCallback(async () => {
    if (!facilityId) throw new Error('No facility selected');
    try {
      return await sportsApi.getSlotAvailability(facilityId, date);
    } catch {
      return fallbackSlotAvailability(facilityId, date);
    }
  }, [facilityId, date]);
  return useAsyncResource(useSignedInLoader(load, facilityId !== null), 'Could not load slots');
}
