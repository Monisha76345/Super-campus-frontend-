export const THREAD_TYPES = ['DIRECT', 'GROUP'] as const;
export const CHAT_MEDIA_TYPES = ['IMAGE', 'VIDEO'] as const;
export const MESSAGE_STATUSES = ['SENT', 'DELIVERED', 'READ'] as const;

/** Open conversations poll for new messages at this interval (no realtime socket yet). */
export const MESSAGE_POLL_INTERVAL_MS = 3000;
export const MAX_MESSAGE_LENGTH = 2000;
/** Prefix for a DM opened locally before the server thread exists. */
export const LOCAL_DIRECT_THREAD_PREFIX = 'direct-';
/** Groups can't shrink below this many participants. */
export const MIN_GROUP_PARTICIPANTS = 2;
export const CHAT_MEDIA_QUALITY = 0.8;
export const GROUP_PHOTO_QUALITY = 0.9;
export const NEW_GROUP_NAME_MAX_LENGTH = 60;
export const SCROLL_TO_END_DELAY_MS = 100;
