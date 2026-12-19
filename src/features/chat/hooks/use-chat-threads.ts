import { useSignedInLoader } from '@/features/auth';
import { chatApi } from '@/features/chat/api/chat-api';
import type { ChatThread } from '@/features/chat/types/chat.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useChatThreads(enabled = true): AsyncResource<ChatThread[]> {
  return useAsyncResource(useSignedInLoader(chatApi.listThreads, enabled), 'Could not load conversations');
}
