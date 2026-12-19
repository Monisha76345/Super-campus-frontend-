import { useSignedInLoader } from '@/features/auth';
import { sportsApi } from '@/features/sports/api/sports-api';
import type { SportsFacilityClosure } from '@/features/sports/types/sports.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

const loadAllClosures = () => sportsApi.getClosures();

export function useSportsClosures(enabled = true): AsyncResource<SportsFacilityClosure[]> {
  return useAsyncResource(useSignedInLoader(loadAllClosures, enabled), 'Could not load court closures');
}
