import { z } from 'zod';

import {
  BOOKING_STATUSES,
  INVITE_CODE_LENGTH,
  PLAYER_ROLES,
  SLOT_STATUSES,
  SPORT_TYPES,
  VENUE_TYPES,
} from '@/features/sports/constants/sports.constants';

export const sportTypeSchema = z.enum(SPORT_TYPES);
export const venueTypeSchema = z.enum(VENUE_TYPES);

export const sportsFacilitySchema = z.object({
  id: z.string(),
  campusId: z.string(),
  name: z.string(),
  sportType: sportTypeSchema.catch('OTHER'),
  venueType: venueTypeSchema,
  location: z.string(),
  description: z.string().nullish(),
  rules: z.string().nullish(),
  /** `HH:mm:ss` */
  openingTime: z.string(),
  closingTime: z.string(),
  slotDurationMinutes: z.coerce.number(),
  maxPlayers: z.coerce.number(),
  isActive: z.union([z.number(), z.boolean()]),
});

export const slotAvailabilitySchema = z.object({
  startTime: z.string(),
  endTime: z.string(),
  status: z.enum(SLOT_STATUSES),
  blockedReason: z.string().nullish(),
  bookingId: z.string().nullish(),
  isOpenGame: z.boolean().nullish(),
  currentPlayers: z.number().nullish(),
  maxPlayers: z.number().nullish(),
});

export const slotAvailabilityResponseSchema = z.object({
  facility: sportsFacilitySchema,
  date: z.string(),
  slots: z.array(slotAvailabilitySchema),
});

export const sportsBookingPlayerSchema = z.object({
  id: z.string(),
  bookingId: z.string(),
  userId: z.string(),
  userName: z.string(),
  userUsn: z.string().nullish(),
  role: z.enum(PLAYER_ROLES),
  qrToken: z.string(),
  joinedAt: z.string(),
});

export const sportsBookingSchema = z.object({
  id: z.string(),
  campusId: z.string(),
  facilityId: z.string(),
  facilityName: z.string().nullish(),
  sportType: z.string().nullish(),
  venueType: z.string().nullish(),
  location: z.string().nullish(),
  userId: z.string(),
  userName: z.string(),
  userUsn: z.string().nullish(),
  /** `YYYY-MM-DD` */
  bookingDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  status: z.enum(BOOKING_STATUSES),
  inviteCode: z.string(),
  isOpenGame: z.union([z.number(), z.boolean()]),
  maxPlayers: z.coerce.number(),
  currentPlayersCount: z.coerce.number(),
  notes: z.string().nullish(),
  cancellationReason: z.string().nullish(),
  qrToken: z.string(),
  myQrToken: z.string().nullish(),
  myRole: z.enum(PLAYER_ROLES).nullish(),
  players: z.array(sportsBookingPlayerSchema).nullish(),
  createdAt: z.string().nullish(),
  updatedAt: z.string().nullish(),
});

export const sportsFacilityClosureSchema = z.object({
  id: z.string(),
  campusId: z.string(),
  facilityId: z.string(),
  closureDate: z.string(),
  startTime: z.string(),
  endTime: z.string(),
  reason: z.string(),
  createdAt: z.string().nullish(),
});

export const callOffResultSchema = z.object({
  message: z.string(),
  closuresCount: z.number().optional(),
});

export const reopenResultSchema = z.object({
  message: z.string(),
  reopenedCount: z.number().optional(),
});

const clockTimeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use 24-hour HH:mm time');

export const callOffFormSchema = z.object({
  facilityId: z.string().min(1),
  closureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a valid date'),
  reason: z.string().trim().min(1, 'Please provide a reason for calling off bookings.'),
});

export const reopenFormSchema = z.object({
  facilityId: z.string().min(1),
  closureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a valid date'),
});

export const facilityTimingFormSchema = z
  .object({
    openingTime: clockTimeSchema,
    closingTime: clockTimeSchema,
    slotDurationMinutes: z.coerce.number().int().positive('Slot duration must be a positive number of minutes'),
  })
  .refine((value) => value.openingTime < value.closingTime, {
    message: 'Closing time must be after opening time',
    path: ['closingTime'],
  });

export const inviteCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .min(1, `Please enter a valid ${INVITE_CODE_LENGTH}-digit invitation code.`);

export const createBookingPayloadSchema = z.object({
  facilityId: z.string(),
  bookingDate: z.string(),
  startTime: z.string(),
  endTime: z.string().optional(),
  isOpenGame: z.boolean().optional(),
  maxPlayers: z.number().optional(),
  notes: z.string().optional(),
  teammates: z
    .array(z.object({ userId: z.string(), userName: z.string(), userUsn: z.string().optional() }))
    .optional(),
});
