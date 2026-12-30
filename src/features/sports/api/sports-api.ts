import { z } from 'zod';

import {
  callOffResultSchema,
  reopenResultSchema,
  slotAvailabilityResponseSchema,
  sportsBookingSchema,
  sportsFacilityClosureSchema,
  sportsFacilitySchema,
} from '@/features/sports/schemas/sports.schema';
import type {
  AdminCallOffPayload,
  AdminReopenPayload,
  AdminUpdateTimingPayload,
  CreateBookingPayload,
  FacilityFilters,
  SlotAvailabilityResponse,
  SportsBooking,
  SportsFacility,
  SportsFacilityClosure,
} from '@/features/sports/types/sports.types';
import { apiRequest } from '@/lib/api/api-client';
import { firstPageParams, paginatedSchema } from '@/lib/api/pagination';

function parseListOrPage<T extends z.ZodType>(schema: T, raw: unknown): z.infer<T>[] {
  return Array.isArray(raw) ? z.array(schema).parse(raw) : paginatedSchema(schema).parse(raw).data;
}

export const sportsApi = {
  async getFacilities(filters: FacilityFilters = {}): Promise<SportsFacility[]> {
    const query = firstPageParams({
      sportType: filters.sportType,
      venueType: filters.venueType,
      search: filters.search?.trim(),
    });
    return parseListOrPage(
      sportsFacilitySchema,
      await apiRequest<unknown>(`/sports/facilities?${query.toString()}`),
    );
  },

  async getSlotAvailability(facilityId: string, date: string): Promise<SlotAvailabilityResponse> {
    const query = new URLSearchParams({ date });
    const data = await apiRequest<unknown>(
      `/sports/facilities/${encodeURIComponent(facilityId)}/slots?${query.toString()}`,
    );
    return slotAvailabilityResponseSchema.parse(data);
  },

  async createBooking(body: CreateBookingPayload): Promise<SportsBooking> {
    return sportsBookingSchema.parse(await apiRequest<unknown>('/sports/bookings', { method: 'POST', body }));
  },

  async getMyBookings(): Promise<SportsBooking[]> {
    return parseListOrPage(
      sportsBookingSchema,
      await apiRequest<unknown>(`/sports/bookings/my?${firstPageParams().toString()}`),
    );
  },

  async joinByCode(inviteCode: string): Promise<SportsBooking> {
    const data = await apiRequest<unknown>('/sports/bookings/join-code', { method: 'POST', body: { inviteCode } });
    return sportsBookingSchema.parse(data);
  },

  async getOpenGames(): Promise<SportsBooking[]> {
    return parseListOrPage(
      sportsBookingSchema,
      await apiRequest<unknown>(`/sports/open-games?${firstPageParams().toString()}`),
    );
  },

  async cancelBooking(bookingId: string, reason?: string): Promise<SportsBooking> {
    const data = await apiRequest<unknown>(`/sports/bookings/${encodeURIComponent(bookingId)}/cancel`, {
      method: 'POST',
      body: { reason },
    });
    return sportsBookingSchema.parse(data);
  },

  async callOffDay(body: AdminCallOffPayload): Promise<z.infer<typeof callOffResultSchema>> {
    return callOffResultSchema.parse(await apiRequest<unknown>('/sports/admin/call-off', { method: 'POST', body }));
  },

  async reopenDay(body: AdminReopenPayload): Promise<z.infer<typeof reopenResultSchema>> {
    return reopenResultSchema.parse(await apiRequest<unknown>('/sports/admin/reopen', { method: 'POST', body }));
  },

  async updateFacilityTiming(facilityId: string, body: AdminUpdateTimingPayload): Promise<SportsFacility> {
    const data = await apiRequest<unknown>(`/sports/admin/facilities/${encodeURIComponent(facilityId)}/timing`, {
      method: 'PATCH',
      body,
    });
    return sportsFacilitySchema.parse(data);
  },

  async getClosures(filters: { facilityId?: string; closureDate?: string } = {}): Promise<SportsFacilityClosure[]> {
    const query = firstPageParams(filters);
    return parseListOrPage(
      sportsFacilityClosureSchema,
      await apiRequest<unknown>(`/sports/admin/closures?${query.toString()}`),
    );
  },
};
