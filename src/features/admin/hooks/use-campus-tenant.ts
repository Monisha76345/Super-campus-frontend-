import { MOCK_TOKEN_PREFIX, PLATFORM_TENANT_ID } from '@/features/admin/constants/admin.constants';
import { useSessionAuth } from '@/features/auth';
import { publicEnv } from '@/lib/config/public-env';

type CampusTenant = {
  /** Tenant for campus-scoped admin calls; platform super admins act on the configured campus. */
  campusTenantId: string;
  /** `false` when signed out or using the offline super-admin token. */
  canCallAdminApi: boolean;
};

export function useCampusTenant(): CampusTenant {
  const session = useSessionAuth();
  const tenantId = session?.tenantId;
  return {
    campusTenantId: tenantId && tenantId !== PLATFORM_TENANT_ID ? tenantId : publicEnv.tenantId,
    canCallAdminApi: Boolean(session && !session.token.startsWith(MOCK_TOKEN_PREFIX)),
  };
}
