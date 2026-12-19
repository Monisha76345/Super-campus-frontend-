import { useCallback } from 'react';

import { directoryApi } from '@/features/admin/api/directory-api';
import { useCampusTenant } from '@/features/admin/hooks/use-campus-tenant';
import type { DirectoryRecord } from '@/features/admin/types/admin.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useDirectoryLookup(): Mutation<[string], DirectoryRecord> {
  const { campusTenantId } = useCampusTenant();
  const lookup = useCallback((usn: string) => directoryApi.getByUsn(campusTenantId, usn), [campusTenantId]);
  return useMutation(lookup, 'Could not find that USN in campus directory.');
}
