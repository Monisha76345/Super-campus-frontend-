import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { z } from 'zod';

import type { COMPOSER_MODES, FEED_FILTERS, POST_STATUSES } from '@/features/community/constants/community.constants';
import type {
  communityPostSchema,
  createPostFormSchema,
  likeResultSchema,
  mySubmissionsSchema,
  postCommentSchema,
  postVisibilitySchema,
} from '@/features/community/schemas/community.schema';
import type {
  communityStorySchema,
  createStoryFormSchema,
  createStoryRequestSchema,
  storyAuthorGroupSchema,
  storyMediaTypeSchema,
  storyViewerSchema,
} from '@/features/community/schemas/story.schema';
import type { Mutation } from '@/hooks/use-mutation';

export type PostVisibility = z.infer<typeof postVisibilitySchema>;
export type PostStatus = (typeof POST_STATUSES)[number];
export type FeedFilter = (typeof FEED_FILTERS)[number];
export type PostComment = z.infer<typeof postCommentSchema>;
export type CommunityPost = z.infer<typeof communityPostSchema>;
export type MySubmissionsData = z.infer<typeof mySubmissionsSchema>;
export type LikeResult = z.infer<typeof likeResultSchema>;
export type CreatePostPayload = z.output<typeof createPostFormSchema>;
export type FeedIconName = ComponentProps<typeof Ionicons>['name'];

export type ComposerMode = (typeof COMPOSER_MODES)[number];
export type StoryMediaType = z.infer<typeof storyMediaTypeSchema>;
export type CommunityStory = z.infer<typeof communityStorySchema>;
export type StoryAuthorGroup = z.infer<typeof storyAuthorGroupSchema>;
export type StoryViewer = z.infer<typeof storyViewerSchema>;
export type CreateStoryForm = z.input<typeof createStoryFormSchema>;
export type CreateStoryValues = z.output<typeof createStoryFormSchema>;
export type CreateStoryRequest = z.infer<typeof createStoryRequestSchema>;

export type ComposerMediaItem = { uri: string; type: 'image' | 'video'; duration?: number };

export type StoryActions = {
  createStory: Mutation<[CreateStoryValues], CommunityStory>;
  markViewed: Mutation<[string], void>;
  deleteStory: Mutation<[string], void>;
  setLike: Mutation<[string, boolean], boolean>;
  reply: Mutation<[string, string], string>;
};
