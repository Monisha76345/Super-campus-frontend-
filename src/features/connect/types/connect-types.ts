export {
  ClubChannelTab,
  ClubRosterFilter,
  ConnectionStatus,
  ConnectTab,
  DirectoryRole,
  EventStatus,
  OpportunityType,
} from '../enum/connect.enums';

import type {
  ConnectionStatus,
  ConnectTab,
  DirectoryRole,
  EventStatus,
  OpportunityType,
} from '../enum/connect.enums';

export interface CampusEvent {
  id: string;
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  capacity: number | null;
  registeredCount: number;
  bannerKey: string | null;
  bannerUrl?: string | null;
  status: EventStatus;
  formattedDate: string;
  formattedTime: string;
  createdBy: string;
}

export interface ClubMember {
  userId: string;
  fullName: string;
  clubRole: string;
  department: string;
  batch?: string | null;
  usn?: string | null;
  initials: string;
  isLead: boolean;
}

export interface ClubPost {
  id: string;
  clubId: string;
  clubName: string;
  title?: string;
  content: string;
  imageUrl?: string;
  likes: number;
  isLiked?: boolean;
  commentsCount: number;
  createdAt: string;
}

export interface ClubAchievement {
  id: string;
  clubId: string;
  title: string;
  description: string;
  badgeText: string;
  date: string;
  imageUrl?: string;
}

export interface CampusClub {
  id: string;
  name: string;
  category: string;
  description: string;
  overview?: string | null;
  memberCount: number;
  bannerKey: string | null;
  bannerUrl?: string | null;
  status: string;
  leadUserId?: string | null;
  leadName?: string | null;
  meetingSchedule?: string | null;
  roomOrVenue?: string | null;
  contactEmail?: string | null;
  isJoined?: boolean;
  members?: ClubMember[];
  posts?: ClubPost[];
  achievements?: ClubAchievement[];
}

export interface CampusOpportunity {
  id: string;
  title: string;
  company: string;
  type: OpportunityType;
  location: string;
  stipendOrSalary: string | null;
  description: string;
  applyUrl: string | null;
  deadline: string | null;
  documentUrl?: string | null;
  documentName?: string | null;
  skillsAndEligibility?: string | null;
  createdBy?: string;
  creatorName?: string | null;
  creatorRole?: string | null;
  creatorPhotoKey?: string | null;
  creatorEmail?: string | null;
}

export interface ConnectMember {
  userId: string;
  fullName: string;
  role: string;
  batch: string | null;
  department: string | null;
  initials: string;
  photoKey: string | null;
  usn: string | null;
  program?: string | null;
  email?: string | null;
  handle?: string;
  connectionId?: string | null;
  connectionStatus?: ConnectionStatus;
}

export interface IncomingConnectionRequest {
  connectionId: string;
  requesterUserId: string;
  fullName: string;
  role: string;
  department: string | null;
  batch: string | null;
  program: string | null;
  initials: string;
  handle: string;
  photoKey: string | null;
  createdAt: string;
}

export interface CreateEventPayload {
  title: string;
  description: string;
  venue: string;
  startsAt: string;
  endsAt: string;
  capacity?: number;
  /** MinIO storage key from document-uploader */
  bannerKey?: string;
}

export interface CreateOpportunityPayload {
  title: string;
  company: string;
  type: OpportunityType;
  location: string;
  description: string;
  skillsAndEligibility?: string;
  stipendOrSalary?: string;
  deadline?: string;
  applyUrl?: string;
  documentUrl?: string;
  documentName?: string;
}

export interface CreateClubAchievementPayload {
  title: string;
  description?: string;
  badgeText?: string;
  date?: string;
}

export interface CreateClubPayload {
  name: string;
  category: string;
  description: string;
  overview?: string;
  achievements?: CreateClubAchievementPayload[];
  leadName?: string;
  meetingSchedule?: string;
  roomOrVenue?: string;
  contactEmail?: string;
  bannerKey?: string;
}

