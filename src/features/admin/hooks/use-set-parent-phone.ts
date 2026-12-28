import { useCallback } from 'react';

import { directoryApi } from '@/features/admin/api/directory-api';
import { useCampusTenant } from '@/features/admin/hooks/use-campus-tenant';
import type { DirectoryRecord } from '@/features/admin/types/admin.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export function useSetParentPhone(): Mutation<[string, string], DirectoryRecord> {
  const { campusTenantId } = useCampusTenant();
  const save = useCallback(
    (usn: string, parentPhone: string) => directoryApi.setParentPhone(campusTenantId, usn, parentPhone),
    [campusTenantId],
  );
  return useMutation(save, 'Could not update parent phone.');
}
