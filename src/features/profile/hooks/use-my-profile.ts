import { useMemo } from 'react';

import { useAuthSession, useSignedInLoader } from '@/features/auth';
import { profileApi } from '@/features/profile/api/profile-api';
import type { CampusProfile } from '@/features/profile/types/profile.types';
import { enrichProfile } from '@/features/profile/utils/enrich-profile';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** The signed-in user's campus profile, with gaps filled from the session. */
export function useMyProfile(): AsyncResource<CampusProfile> {
  const { user } = useAuthSession();
  const resource = useAsyncResource(useSignedInLoader(profileApi.getMine), 'Profile could not be loaded');
  const enriched = useMemo(
    () => (resource.data ? enrichProfile(resource.data, user) : undefined),
    [resource.data, user],
  );
  return { ...resource, data: enriched };
}
