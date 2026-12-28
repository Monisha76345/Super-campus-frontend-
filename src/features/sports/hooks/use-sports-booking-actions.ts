import { sportsApi } from '@/features/sports/api/sports-api';
import type { CreateBookingPayload, SportsBooking } from '@/features/sports/types/sports.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useCreateSportsBooking(): Mutation<[CreateBookingPayload], SportsBooking> {
  return useMutation(sportsApi.createBooking, 'Could not confirm court booking.');
}

export function useJoinGameByCode(): Mutation<[string], SportsBooking> {
  return useMutation(sportsApi.joinByCode, 'Invalid or expired invitation code.');
}

export function useCancelSportsBooking(): Mutation<[string, string?], SportsBooking> {
  return useMutation(sportsApi.cancelBooking, 'Could not cancel booking.');
}
