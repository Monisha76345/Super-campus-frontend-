import type { SportCardItem } from '@/features/sports/constants/campus-sports.constants';
import {
  DEFAULT_CLOSING_TIME,
  DEFAULT_OPENING_TIME,
  DEFAULT_SLOT_DURATION_MINUTES,
  FALLBACK_FACILITIES,
  FALLBACK_SLOT_HOURS,
  FALLBACK_SLOT_MAX_PLAYERS,
} from '@/features/sports/constants/sports.constants';
import type {
  SlotAvailability,
  SlotAvailabilityResponse,
  SportsFacility,
} from '@/features/sports/types/sports.types';
import { publicEnv } from '@/lib/config/public-env';

const padHour = (hour: number) => `${String(hour).padStart(2, '0')}:00:00`;

export function fallbackFacilities(): SportsFacility[] {
  return [...FALLBACK_FACILITIES];
}

/** Offline hourly grid so the booking sheet stays usable when availability can't be fetched. */
export function fallbackSlotAvailability(facilityId: string, date: string): SlotAvailabilityResponse {
  const slots: SlotAvailability[] = [];
  for (let hour = FALLBACK_SLOT_HOURS.first; hour <= FALLBACK_SLOT_HOURS.last; hour += 1) {
    slots.push({
      startTime: padHour(hour),
      endTime: padHour(hour + 1),
      status: 'AVAILABLE',
      maxPlayers: FALLBACK_SLOT_MAX_PLAYERS,
      currentPlayers: 0,
    });
  }
  const facility = FALLBACK_FACILITIES.find((item) => item.id === facilityId) ?? FALLBACK_FACILITIES[0];
  return { facility, date, slots };
}

/** Stand-in court for a sport the facilities list doesn't include yet. */
export function placeholderFacility(sport: SportCardItem): SportsFacility {
  return {
    id: `fac-${sport.sportType.toLowerCase()}-1`,
    campusId: publicEnv.tenantId,
    name: `${sport.title} Court`,
    sportType: sport.sportType,
    venueType: sport.tag === 'Indoor' ? 'INDOOR' : 'OUTDOOR',
    location: sport.subtitle.split('·')[1]?.trim() || 'Campus Sports Area',
    openingTime: `${DEFAULT_OPENING_TIME}:00`,
    closingTime: `${DEFAULT_CLOSING_TIME}:00`,
    slotDurationMinutes: DEFAULT_SLOT_DURATION_MINUTES,
    maxPlayers: sport.maxPlayers,
    isActive: 1,
  };
}
