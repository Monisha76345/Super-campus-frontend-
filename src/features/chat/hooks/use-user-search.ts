import { chatApi } from '@/features/chat/api/chat-api';
import type { SearchUser } from '@/features/chat/types/chat.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

/** Campus directory search; an empty query returns suggested students. */
export function useUserSearch(): Mutation<[string], SearchUser[]> {
  return useMutation(chatApi.searchUsers, 'Could not search students');
}
