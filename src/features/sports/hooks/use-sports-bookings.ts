import { useSignedInLoader } from '@/features/auth';
import { sportsApi } from '@/features/sports/api/sports-api';
import type { SportsBooking } from '@/features/sports/types/sports.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useMySportsBookings(enabled = true): AsyncResource<SportsBooking[]> {
  return useAsyncResource(useSignedInLoader(sportsApi.getMyBookings, enabled), 'Could not load your bookings');
}

/** Games other students opened to campus players. */
export function useOpenGames(enabled = true): AsyncResource<SportsBooking[]> {
  return useAsyncResource(useSignedInLoader(sportsApi.getOpenGames, enabled), 'Could not load open games');
}
