import { useCallback } from 'react';

import { communityApi } from '@/features/community/api/community-api';
import type { CommunityPost, FeedFilter, MySubmissionsData } from '@/features/community/types/community.types';
import { useSignedInLoader } from '@/features/auth';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export function useCommunityFeed(filter: FeedFilter): AsyncResource<CommunityPost[]> {
  const load = useCallback(() => communityApi.listFeed(filter), [filter]);
  return useAsyncResource(useSignedInLoader(load), 'Could not load the campus feed');
}

export function useMySubmissions(): AsyncResource<MySubmissionsData> {
  return useAsyncResource(useSignedInLoader(communityApi.getMySubmissions), 'Could not load your submissions');
}
