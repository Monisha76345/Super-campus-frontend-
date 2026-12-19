import { z } from 'zod';

import { chatMessageSchema, chatThreadSchema, searchUserSchema } from '@/features/chat/schemas/chat.schema';
import type {
  ChatMessage,
  ChatThread,
  CreateGroupPayload,
  SearchUser,
  SendMessagePayload,
  UpdateGroupPayload,
} from '@/features/chat/types/chat.types';
import { apiRequest } from '@/lib/api/api-client';

const threadPath = (threadId: string, suffix = '') => `/chat/threads/${encodeURIComponent(threadId)}${suffix}`;

export const chatApi = {
  async listThreads(): Promise<ChatThread[]> {
    return z.array(chatThreadSchema).parse(await apiRequest<unknown>('/chat/threads'));
  },

  async getThread(threadId: string): Promise<ChatThread> {
    return chatThreadSchema.parse(await apiRequest<unknown>(threadPath(threadId)));
  },

  async listMessages(threadId: string): Promise<ChatMessage[]> {
    return z.array(chatMessageSchema).parse(await apiRequest<unknown>(threadPath(threadId, '/messages')));
  },

  async startDirect(recipientUserId: string): Promise<ChatThread> {
    const data = await apiRequest<unknown>('/chat/threads/direct', { method: 'POST', body: { recipientUserId } });
    return chatThreadSchema.parse(data);
  },

  async sendMessage(threadId: string, body: SendMessagePayload): Promise<ChatMessage> {
    const data = await apiRequest<unknown>(threadPath(threadId, '/messages'), { method: 'POST', body });
    return chatMessageSchema.parse(data);
  },

  async searchUsers(query: string): Promise<SearchUser[]> {
    const trimmed = query.trim();
    const qs = trimmed ? `?${new URLSearchParams({ query: trimmed }).toString()}` : '';
    return z.array(searchUserSchema).parse(await apiRequest<unknown>(`/chat/users/search${qs}`));
  },

  async createGroup(body: CreateGroupPayload): Promise<ChatThread> {
    return chatThreadSchema.parse(await apiRequest<unknown>('/chat/threads/group', { method: 'POST', body }));
  },

  async updateGroup(threadId: string, body: UpdateGroupPayload): Promise<ChatThread> {
    const data = await apiRequest<unknown>(threadPath(threadId, '/group'), { method: 'PATCH', body });
    return chatThreadSchema.parse(data);
  },
};
