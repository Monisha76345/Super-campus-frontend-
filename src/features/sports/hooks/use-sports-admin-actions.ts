import { sportsApi } from '@/features/sports/api/sports-api';
import { useMutation } from '@/hooks/use-mutation';

export function useSportsAdminActions() {
  return {
    callOff: useMutation(sportsApi.callOffDay, 'Failed to call off day.'),
    reopen: useMutation(sportsApi.reopenDay, 'Failed to reopen bookings.'),
    updateTiming: useMutation(sportsApi.updateFacilityTiming, 'Failed to update timings.'),
  };
}
