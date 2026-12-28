export const POST_VISIBILITIES = ['ONLY_ME', 'CAMPUS', 'PUBLIC'] as const;
export const POST_STATUSES = ['PENDING_APPROVAL', 'APPROVED', 'REJECTED'] as const;
export const FEED_FILTERS = ['campus', 'following', 'clubs'] as const;
export const FEED_PAGE_SIZE = 20;
export const MAX_POST_MEDIA = 4;
export const MAX_POST_VIDEO_SECONDS = 150;
export const POST_CONTENT_MAX_LENGTH = 2000;

export const COMPOSER_MODES = ['post', 'story'] as const;
export const STORY_MEDIA_TYPES = ['IMAGE', 'VIDEO'] as const;
export const MAX_STORY_MEDIA = 1;
export const MAX_STORY_VIDEO_SECONDS = 60;
export const STORY_CAPTION_MAX_LENGTH = 500;
export const STORY_REPLY_MAX_LENGTH = 1000;
/** How long the "Message sent" confirmation stays visible in the viewer. */
export const STORY_REPLY_SENT_NOTICE_MS = 2000;
/** Portrait crop for story photos, matching full-screen playback. */
export const STORY_CROP_ASPECT: [number, number] = [9, 16];
/** How long a photo story stays on screen before advancing. */
export const STORY_IMAGE_DURATION_MS = 5000;
export const MS_PER_SECOND = 1000;
export const MS_PER_MINUTE = 60 * MS_PER_SECOND;
export const MS_PER_HOUR = 60 * MS_PER_MINUTE;

export const STORY_VIEWER = {
  /** Hold this long to pause instead of skipping. */
  longPressMs: 200,
  /** Downward drag that closes the viewer. */
  swipeCloseDistance: 110,
  /** Movement before the swipe-to-close gesture takes over from taps. */
  swipeStartDistance: 12,
  /** Share of the screen width that steps back when tapped. */
  previousZoneRatio: 0.33,
  progressHeight: 2.5,
  headerAvatarSize: 34,
} as const;

export const STORY_RING = {
  avatarSize: 60,
  ringWidth: 2.5,
  ringGap: 2.5,
  itemWidth: 74,
  addBadgeSize: 20,
} as const;
