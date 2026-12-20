import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import type { z } from 'zod';

import type { FEED_FILTERS, POST_STATUSES } from '@/features/community/constants/community.constants';
import type {
  communityPostSchema,
  createPostFormSchema,
  likeResultSchema,
  mySubmissionsSchema,
  postCommentSchema,
  postVisibilitySchema,
} from '@/features/community/schemas/community.schema';

export type PostVisibility = z.infer<typeof postVisibilitySchema>;
export type PostStatus = (typeof POST_STATUSES)[number];
export type FeedFilter = (typeof FEED_FILTERS)[number];
export type PostComment = z.infer<typeof postCommentSchema>;
export type CommunityPost = z.infer<typeof communityPostSchema>;
export type MySubmissionsData = z.infer<typeof mySubmissionsSchema>;
export type LikeResult = z.infer<typeof likeResultSchema>;
export type CreatePostPayload = z.output<typeof createPostFormSchema>;
export type FeedIconName = ComponentProps<typeof Ionicons>['name'];
