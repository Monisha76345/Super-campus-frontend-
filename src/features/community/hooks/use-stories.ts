import { storyApi } from '@/features/community/api/story-api';
import type { StoryAuthorGroup } from '@/features/community/types/community.types';
import { useSignedInLoader } from '@/features/auth';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useStories(): AsyncResource<StoryAuthorGroup[]> {
  return useAsyncResource(useSignedInLoader(storyApi.listStories), 'Could not load stories');
}
