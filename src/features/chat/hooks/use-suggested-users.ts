import { useSignedInLoader } from '@/features/auth';
import { chatApi } from '@/features/chat/api/chat-api';
import type { SearchUser } from '@/features/chat/types/chat.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

const loadSuggestions = () => chatApi.searchUsers('');

/** Campus members suggested before the user types a search. */
export function useSuggestedUsers(): AsyncResource<SearchUser[]> {
  return useAsyncResource(useSignedInLoader(loadSuggestions), 'Could not load campus members');
}
