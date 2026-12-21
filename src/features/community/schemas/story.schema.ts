import { z } from 'zod';

import {
  STORY_CAPTION_MAX_LENGTH,
  STORY_MEDIA_TYPES,
  STORY_REPLY_MAX_LENGTH,
} from '@/features/community/constants/community.constants';
import { postVisibilitySchema } from '@/features/community/schemas/community.schema';

export const storyMediaTypeSchema = z.enum(STORY_MEDIA_TYPES);

export const communityStorySchema = z.object({
  id: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  authorHandle: z.string().nullable(),
  authorAvatar: z.string().nullable(),
  mediaUrl: z.string(),
  mediaType: storyMediaTypeSchema,
  caption: z.string().nullable(),
  visibility: postVisibilitySchema,
  viewCount: z.number().nullable(),
  likeCount: z.number().nullable().catch(null),
  isViewedByMe: z.boolean(),
  isLikedByMe: z.boolean().catch(false),
  isMine: z.boolean(),
  createdAt: z.string(),
  expiresAt: z.string(),
});

export const storyAuthorGroupSchema = z.object({
  authorId: z.string(),
  authorName: z.string(),
  authorHandle: z.string().nullable(),
  authorAvatar: z.string().nullable(),
  isMine: z.boolean(),
  hasUnseen: z.boolean(),
  latestCreatedAt: z.string(),
  stories: z.array(communityStorySchema),
});

export const storyViewerSchema = z.object({
  userId: z.string(),
  name: z.string(),
  handle: z.string().nullable(),
  photoKey: z.string().nullable(),
  viewedAt: z.string(),
  hasLiked: z.boolean().catch(false),
});

export const storyViewedSchema = z.object({ viewed: z.boolean() });
export const storyLikeSchema = z.object({ storyId: z.string(), isLikedByMe: z.boolean() });
export const storyReplyResultSchema = z.object({ threadId: z.string() });

export const storyReplyFormSchema = z.object({
  message: z
    .string()
    .trim()
    .min(1, 'Write a message to send.')
    .max(STORY_REPLY_MAX_LENGTH, `Messages can be up to ${STORY_REPLY_MAX_LENGTH} characters.`),
});

/** What the composer collects before upload; `mediaUri` is a local file. */
export const createStoryFormSchema = z.object({
  mediaUri: z.string().min(1, 'Please pick a photo or video for your story.'),
  mediaType: storyMediaTypeSchema,
  caption: z
    .string()
    .trim()
    .max(STORY_CAPTION_MAX_LENGTH, `Captions can be up to ${STORY_CAPTION_MAX_LENGTH} characters.`),
  visibility: postVisibilitySchema,
});

/** Body sent to `POST /community/stories` after the media is uploaded. */
export const createStoryRequestSchema = z.object({
  mediaUrl: z.string().min(1),
  mediaType: storyMediaTypeSchema,
  caption: z.string().optional(),
  visibility: postVisibilitySchema,
});
