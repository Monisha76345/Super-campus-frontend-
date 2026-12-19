import type { Ionicons } from '@expo/vector-icons';

import type { SportType } from '@/features/sports/types/sports.types';

export type SportCardItem = {
  sportType: SportType;
  title: string;
  subtitle: string;
  tag: 'Indoor' | 'Outdoor';
  icon: keyof typeof Ionicons.glyphMap;
  /** Roster size used when the court isn't in the facilities list yet. */
  maxPlayers: number;
};

export const SPORT_VENUE_FILTERS = ['All', 'Indoor', 'Outdoor'] as const;
export type SportVenueFilter = (typeof SPORT_VENUE_FILTERS)[number];

export const CAMPUS_SPORTS_LIST: readonly SportCardItem[] = [
  {
    sportType: 'BADMINTON',
    title: 'Badminton',
    subtitle: '1 court · Indoor Stadium',
    tag: 'Indoor',
    icon: 'tennisball-outline',
    maxPlayers: 4,
  },
  {
    sportType: 'BASKETBALL',
    title: 'Basketball',
    subtitle: '1 court · Main Sports Complex',
    tag: 'Outdoor',
    icon: 'basketball-outline',
    maxPlayers: 10,
  },
  {
    sportType: 'FOOTBALL',
    title: 'Football',
    subtitle: '1 turf · Main Athletic Ground',
    tag: 'Outdoor',
    icon: 'football-outline',
    maxPlayers: 14,
  },
  {
    sportType: 'PICKLEBALL',
    title: 'Pickleball',
    subtitle: '2 courts · NMIT Pickleball Courts',
    tag: 'Outdoor',
    icon: 'tennisball',
    maxPlayers: 4,
  },
  {
    sportType: 'TENNIS',
    title: 'Tennis',
    subtitle: '1 court · NMIT Tennis Arena',
    tag: 'Outdoor',
    icon: 'tennisball-outline',
    maxPlayers: 4,
  },
  {
    sportType: 'TABLE_TENNIS',
    title: 'Table Tennis',
    subtitle: '1 table · Indoor Stadium',
    tag: 'Indoor',
    icon: 'disc-outline',
    maxPlayers: 4,
  },
];
