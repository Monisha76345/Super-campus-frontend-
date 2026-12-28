import type { AccountRole } from '@/features/auth';

export const CONNECT_TABS = ['events', 'clubs', 'internships', 'jobs'] as const;
export const CONNECT_VIEW_MODES = [
  'hub',
  'directory',
  'feed',
  'create_event',
  'create_club',
  'create_opportunity',
  'member_profile',
] as const;
/** Full-screen flows that hide the bottom tab bar. */
export const FULL_SCREEN_MODES = ['member_profile', 'create_event', 'create_club', 'create_opportunity'] as const;
export const DIRECTORY_ROLES = ['Alumni', 'Students', 'Faculty', 'Connections'] as const;
export const OPPORTUNITY_TYPES = ['INTERNSHIP', 'JOB'] as const;
export const EVENT_STATUSES = ['UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'] as const;
export const CONNECTION_STATUSES = ['NONE', 'PENDING', 'INCOMING_REQUEST', 'ACCEPTED'] as const;
export const CONNECTION_ACTIONS = ['ACCEPT', 'DECLINE'] as const;

export const JOB_POSTER_ROLES: readonly AccountRole[] = ['alumni', 'faculty', 'admin', 'superadmin'];
export const CLUB_CREATOR_ROLES: readonly AccountRole[] = ['faculty', 'admin', 'superadmin'];

export const CLUB_CATEGORIES = [
  'Technical',
  'Coding',
  'Cultural & Arts',
  'Robotics & IoT',
  'Professional',
  'Social & Leadership',
  'Sports & Fitness',
] as const;

export const CLUB_ACHIEVEMENT_BADGE = 'Milestone 🏆';
export const EVENT_BANNER_ASPECT: [number, number] = [16, 9];
export const EVENT_BANNER_MIME_TYPE = 'image/jpeg';
export const DEFAULT_CAMPUS_SHORT_NAME = 'NMIT';
export const ALL_BATCHES = 'All batches';
export const DIRECTORY_BATCHES = [ALL_BATCHES, '2024', '2023', '2022', '2021', '2020', '2019', '2018', '1996'] as const;
/** Placement & Career Cell inbox, used when an opportunity has no human poster. */
export const CAREER_CELL_USER_ID = '22222222-2222-4222-8222-222222222224';

/** Horizontal padding of the Connect feed screen; the glass sheet offsets against it. */
export const FEED_SCREEN_PADDING = 16;
