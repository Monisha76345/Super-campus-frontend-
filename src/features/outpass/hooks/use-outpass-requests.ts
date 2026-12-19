import { useSignedInLoader } from '@/features/auth';
import { outpassApi } from '@/features/outpass/api/outpass-api';
import type { OutpassItem } from '@/features/outpass/types/outpass.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Outpass requests: every student's for wardens/admins, otherwise the signed-in student's own. */
export function useOutpassRequests(scope: 'mine' | 'admin'): AsyncResource<OutpassItem[]> {
  const load = useSignedInLoader(scope === 'admin' ? outpassApi.getAdminRequests : outpassApi.getMyRequests);
  return useAsyncResource(load, 'Could not load outpass requests');
}
