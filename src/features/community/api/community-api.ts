import { z } from 'zod';

import { FEED_PAGE_SIZE } from '@/features/community/constants/community.constants';
import {
  communityPostSchema,
  deleteResultSchema,
  likeResultSchema,
  mySubmissionsSchema,
} from '@/features/community/schemas/community.schema';
import type {
  CommunityPost,
  CreatePostPayload,
  FeedFilter,
  LikeResult,
  MySubmissionsData,
} from '@/features/community/types/community.types';
import { apiRequest } from '@/lib/api/api-client';

const postPath = (postId: string, suffix = '') => `/community/posts/${encodeURIComponent(postId)}${suffix}`;

export const communityApi = {
  async listFeed(tab: FeedFilter, page = 1, limit = FEED_PAGE_SIZE): Promise<CommunityPost[]> {
    const params = new URLSearchParams({ tab, page: String(page), limit: String(limit) });
    return z.array(communityPostSchema).parse(await apiRequest<unknown>(`/community/posts?${params}`));
  },

  async createPost(body: CreatePostPayload): Promise<CommunityPost> {
    return communityPostSchema.parse(await apiRequest<unknown>('/community/posts', { method: 'POST', body }));
  },

  async getMySubmissions(): Promise<MySubmissionsData> {
    return mySubmissionsSchema.parse(await apiRequest<unknown>('/community/my-submissions'));
  },

  async toggleLike(postId: string): Promise<LikeResult> {
    return likeResultSchema.parse(await apiRequest<unknown>(postPath(postId, '/like'), { method: 'POST' }));
  },

  async addComment(postId: string, content: string): Promise<CommunityPost> {
    const data = await apiRequest<unknown>(postPath(postId, '/comments'), { method: 'POST', body: { content } });
    return communityPostSchema.parse(data);
  },

  async deletePost(postId: string): Promise<void> {
    deleteResultSchema.parse(await apiRequest<unknown>(postPath(postId), { method: 'DELETE' }));
  },
};
