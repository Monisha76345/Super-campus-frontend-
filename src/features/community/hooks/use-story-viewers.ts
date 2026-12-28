import { useCallback } from 'react';

import { storyApi } from '@/features/community/api/story-api';
import type { StoryViewer } from '@/features/community/types/community.types';
import { useSignedInLoader } from '@/features/auth';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useStoryViewers(storyId: string): AsyncResource<StoryViewer[]> {
  const load = useCallback(() => storyApi.listViewers(storyId), [storyId]);
  return useAsyncResource(useSignedInLoader(load), 'Could not load who viewed your story');
}
