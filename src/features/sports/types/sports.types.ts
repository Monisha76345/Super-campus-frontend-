import type { z } from 'zod';

import type {
  callOffFormSchema,
  createBookingPayloadSchema,
  facilityTimingFormSchema,
  reopenFormSchema,
  slotAvailabilityResponseSchema,
  slotAvailabilitySchema,
  sportsBookingPlayerSchema,
  sportsBookingSchema,
  sportsFacilityClosureSchema,
  sportsFacilitySchema,
  sportTypeSchema,
  venueTypeSchema,
} from '@/features/sports/schemas/sports.schema';

export type SportType = z.infer<typeof sportTypeSchema>;
export type VenueType = z.infer<typeof venueTypeSchema>;
export type SportsFacility = z.infer<typeof sportsFacilitySchema>;
export type SlotAvailability = z.infer<typeof slotAvailabilitySchema>;
export type SlotAvailabilityResponse = z.infer<typeof slotAvailabilityResponseSchema>;
export type SportsBookingPlayer = z.infer<typeof sportsBookingPlayerSchema>;
export type SportsBooking = z.infer<typeof sportsBookingSchema>;
export type BookingStatus = SportsBooking['status'];
export type PlayerRole = SportsBookingPlayer['role'];
export type SportsFacilityClosure = z.infer<typeof sportsFacilityClosureSchema>;
export type CreateBookingPayload = z.infer<typeof createBookingPayloadSchema>;
export type AdminCallOffPayload = z.output<typeof callOffFormSchema>;
export type AdminReopenPayload = z.output<typeof reopenFormSchema>;
export type AdminUpdateTimingPayload = z.output<typeof facilityTimingFormSchema>;

export type FacilityFilters = {
  sportType?: SportType;
  venueType?: VenueType;
  search?: string;
};
