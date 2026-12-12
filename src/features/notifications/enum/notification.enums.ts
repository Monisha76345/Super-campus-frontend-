export enum NotificationCategory {
  Messages = 'MESSAGES',
  Projects = 'PROJECTS',
  Outpass = 'OUTPASS',
  Sports = 'SPORTS',
  Marketplace = 'MARKETPLACE',
  Connect = 'CONNECT',
  Campus = 'CAMPUS',
}

export enum NotificationType {
  ChatMessage = 'CHAT_MESSAGE',
  ConnectionRequest = 'CONNECTION_REQUEST',
  ConnectionAccepted = 'CONNECTION_ACCEPTED',
  OutpassSubmitted = 'OUTPASS_SUBMITTED',
  OutpassApproved = 'OUTPASS_APPROVED',
  OutpassRejected = 'OUTPASS_REJECTED',
  OutpassOverdue = 'OUTPASS_OVERDUE',
  SportsPlayerJoined = 'SPORTS_PLAYER_JOINED',
  SportsTeammateAdded = 'SPORTS_TEAMMATE_ADDED',
  SportsBookingCancelled = 'SPORTS_BOOKING_CANCELLED',
  ProjectApplication = 'PROJECT_APPLICATION',
  MarketplaceListingApproved = 'MARKETPLACE_LISTING_APPROVED',
  MarketplaceListingRejected = 'MARKETPLACE_LISTING_REJECTED',
  CampusAnnouncement = 'CAMPUS_ANNOUNCEMENT',
}
