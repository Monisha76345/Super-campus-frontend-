import { useCallback } from 'react';

import { directoryApi } from '@/features/admin/api/directory-api';
import { useCampusTenant } from '@/features/admin/hooks/use-campus-tenant';
import type { PendingAlumnus } from '@/features/admin/types/admin.types';
import { useSignedInLoader } from '@/features/auth';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Alumni whose mobile claims wait for admin approval; loads only while `enabled`. */
export function usePendingAlumni(enabled: boolean): AsyncResource<PendingAlumnus[]> {
  const { campusTenantId } = useCampusTenant();
  const load = useCallback(() => directoryApi.listPendingAlumni(campusTenantId), [campusTenantId]);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Failed to connect to campus alumni server.');
}
