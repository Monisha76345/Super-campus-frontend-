import { z } from 'zod';

import { deleteResultSchema } from '@/features/community/schemas/community.schema';
import {
  communityStorySchema,
  storyAuthorGroupSchema,
  storyLikeSchema,
  storyReplyResultSchema,
  storyViewedSchema,
  storyViewerSchema,
} from '@/features/community/schemas/story.schema';
import type {
  CommunityStory,
  CreateStoryRequest,
  StoryAuthorGroup,
  StoryViewer,
} from '@/features/community/types/community.types';
import { apiRequest } from '@/lib/api/api-client';

const storyPath = (storyId: string, suffix = '') => `/community/stories/${encodeURIComponent(storyId)}${suffix}`;

export const storyApi = {
  async listStories(): Promise<StoryAuthorGroup[]> {
    return z.array(storyAuthorGroupSchema).parse(await apiRequest<unknown>('/community/stories'));
  },

  async createStory(body: CreateStoryRequest): Promise<CommunityStory> {
    return communityStorySchema.parse(await apiRequest<unknown>('/community/stories', { method: 'POST', body }));
  },

  async markViewed(storyId: string): Promise<void> {
    storyViewedSchema.parse(await apiRequest<unknown>(storyPath(storyId, '/view'), { method: 'POST' }));
  },

  async setLike(storyId: string, liked: boolean): Promise<boolean> {
    const data = await apiRequest<unknown>(storyPath(storyId, '/like'), { method: liked ? 'POST' : 'DELETE' });
    return storyLikeSchema.parse(data).isLikedByMe;
  },

  async reply(storyId: string, message: string): Promise<string> {
    const data = await apiRequest<unknown>(storyPath(storyId, '/reply'), { method: 'POST', body: { message } });
    return storyReplyResultSchema.parse(data).threadId;
  },

  async listViewers(storyId: string): Promise<StoryViewer[]> {
    return z.array(storyViewerSchema).parse(await apiRequest<unknown>(storyPath(storyId, '/viewers')));
  },

  async deleteStory(storyId: string): Promise<void> {
    deleteResultSchema.parse(await apiRequest<unknown>(storyPath(storyId), { method: 'DELETE' }));
  },
};
