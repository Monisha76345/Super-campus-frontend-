import { z } from 'zod';

import { MAX_POST_MEDIA, POST_STATUSES, POST_VISIBILITIES } from '@/features/community/constants/community.constants';

export const postVisibilitySchema = z.enum(POST_VISIBILITIES);

export const postCommentSchema = z.object({
  id: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  authorRole: z.string(),
  authorAvatar: z.string().nullable(),
  content: z.string(),
  createdAt: z.string(),
});

export const communityPostSchema = z.object({
  id: z.string(),
  campusId: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  authorRole: z.string(),
  authorHandle: z.string().nullable(),
  authorAvatar: z.string().nullable(),
  content: z.string(),
  mediaUrls: z.array(z.string()).catch([]),
  visibility: postVisibilitySchema,
  status: z.enum(POST_STATUSES),
  rejectionReason: z.string().nullable(),
  likeCount: z.number(),
  commentCount: z.number(),
  isLikedByMe: z.boolean(),
  comments: z.array(postCommentSchema).catch([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const mySubmissionsSchema = z.object({
  pendingCount: z.number(),
  approvedCount: z.number(),
  rejectedCount: z.number(),
  posts: z.array(communityPostSchema),
});

export const likeResultSchema = z.object({ likeCount: z.number(), isLikedByMe: z.boolean() });
export const deleteResultSchema = z.object({ deleted: z.boolean() });

export const createPostFormSchema = z
  .object({
    content: z.string().trim(),
    mediaUrls: z.array(z.string()).max(MAX_POST_MEDIA, `You can attach up to ${MAX_POST_MEDIA} photos or videos.`),
    visibility: postVisibilitySchema,
  })
  .refine((post) => post.content.length > 0 || post.mediaUrls.length > 0, {
    message: 'Please write a message or select a photo/video to share.',
  });

export const commentFormSchema = z.object({
  content: z.string().trim().min(1, 'Please write a comment.'),
});
