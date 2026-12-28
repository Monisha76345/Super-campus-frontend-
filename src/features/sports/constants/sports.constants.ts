import { publicEnv } from '@/lib/config/public-env';

export const SPORT_TYPES = [
  'BADMINTON',
  'BASKETBALL',
  'PICKLEBALL',
  'TABLE_TENNIS',
  'FOOTBALL',
  'TENNIS',
  'CRICKET',
  'OTHER',
] as const;

export const VENUE_TYPES = ['INDOOR', 'OUTDOOR'] as const;
export const BOOKING_STATUSES = ['CONFIRMED', 'CANCELLED', 'COMPLETED'] as const;
export const PLAYER_ROLES = ['HOST', 'PLAYER'] as const;
export const SLOT_STATUSES = ['AVAILABLE', 'BOOKED', 'BLOCKED', 'PAST'] as const;

/** `facilityId` value that applies an admin call-off / reopen to every court. */
export const ALL_FACILITIES_ID = 'ALL';

export const DEFAULT_SLOT_DURATION_MINUTES = 60;
export const DEFAULT_OPENING_TIME = '06:00';
export const DEFAULT_CLOSING_TIME = '22:00';
export const DEFAULT_CALL_OFF_REASON = 'Campus Sports Meet / Court Maintenance';
export const INVITE_CODE_LENGTH = 6;

/** Hours (24h) covered by the offline slot grid shown when availability can't be fetched. */
export const FALLBACK_SLOT_HOURS = { first: 6, last: 21 } as const;
export const FALLBACK_SLOT_MAX_PLAYERS = 4;

/** Courts shown when the facilities endpoint is unreachable or empty, so booking UI still renders. */
export const FALLBACK_FACILITIES = [
  {
    id: 'fac-badminton-1',
    campusId: publicEnv.tenantId,
    name: 'Badminton Court 1',
    sportType: 'BADMINTON',
    venueType: 'INDOOR',
    location: 'Indoor Sports Complex · Floor 1',
    description: 'Championship wooden floor court with professional LED lighting.',
    rules: 'Non-marking badminton shoes mandatory. Maximum 4 players.',
    openingTime: '06:00:00',
    closingTime: '22:00:00',
    slotDurationMinutes: 60,
    maxPlayers: 4,
    isActive: 1,
  },
  {
    id: 'fac-badminton-2',
    campusId: publicEnv.tenantId,
    name: 'Badminton Court 2',
    sportType: 'BADMINTON',
    venueType: 'INDOOR',
    location: 'Indoor Sports Complex · Floor 1',
    description: 'Tournament synthetic court with net tension regulator.',
    rules: 'Non-marking shoes only. Maximum 4 players per slot.',
    openingTime: '06:00:00',
    closingTime: '22:00:00',
    slotDurationMinutes: 60,
    maxPlayers: 4,
    isActive: 1,
  },
  {
    id: 'fac-pickleball-1',
    campusId: publicEnv.tenantId,
    name: 'Pickleball Court A',
    sportType: 'PICKLEBALL',
    venueType: 'OUTDOOR',
    location: 'North Quad Sports Arena',
    description: 'Dedicated outdoor acrylic pickleball court with night floodlights.',
    rules: 'Standard pickleball paddles and balls required. Respect slot timing.',
    openingTime: '06:00:00',
    closingTime: '21:00:00',
    slotDurationMinutes: 60,
    maxPlayers: 4,
    isActive: 1,
  },
  {
    id: 'fac-basketball-1',
    campusId: publicEnv.tenantId,
    name: 'Main Basketball Arena',
    sportType: 'BASKETBALL',
    venueType: 'OUTDOOR',
    location: 'Campus Central Ground',
    description: 'Full-size regulation outdoor basketball court with fiber backboards.',
    rules: 'Proper sports footwear required. Maximum 10 players for full-court run.',
    openingTime: '06:00:00',
    closingTime: '20:00:00',
    slotDurationMinutes: 60,
    maxPlayers: 10,
    isActive: 1,
  },
] as const;
