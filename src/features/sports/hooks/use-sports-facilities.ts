import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { sportsApi } from '@/features/sports/api/sports-api';
import type { FacilityFilters, SportsFacility } from '@/features/sports/types/sports.types';
import { fallbackFacilities } from '@/features/sports/utils/sports-fallbacks';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Bookable courts; falls back to the built-in court list when the API is empty or unreachable. */
export function useSportsFacilities(filters: FacilityFilters = {}, enabled = true): AsyncResource<SportsFacility[]> {
  const { sportType, venueType, search } = filters;
  const load = useCallback(async () => {
    try {
      const facilities = await sportsApi.getFacilities({ sportType, venueType, search });
      return facilities.length > 0 ? facilities : fallbackFacilities();
    } catch {
      return fallbackFacilities();
    }
  }, [sportType, venueType, search]);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Could not load courts');
}
