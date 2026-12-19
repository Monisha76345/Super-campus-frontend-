import { useCallback } from 'react';

import { directoryApi } from '@/features/admin/api/directory-api';
import { useCampusTenant } from '@/features/admin/hooks/use-campus-tenant';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

type UseReviewAlumnusReturn = {
  approve: Mutation<[string], void>;
  reject: Mutation<[string], void>;
};

/** Approve or reject an alumni mobile claim by USN. */
export function useReviewAlumnus(): UseReviewAlumnusReturn {
  const { campusTenantId } = useCampusTenant();
  const approve = useCallback((usn: string) => directoryApi.approveAlumnus(campusTenantId, usn), [campusTenantId]);
  const reject = useCallback((usn: string) => directoryApi.rejectAlumnus(campusTenantId, usn), [campusTenantId]);
  return {
    approve: useMutation(approve, 'Could not approve alumni. Please try again.'),
    reject: useMutation(reject, 'Could not reject alumni claim.'),
  };
}
