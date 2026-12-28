import { useSignedInLoader } from '@/features/auth';
import type { FoodBusiness, FoodOrder } from '@/features/food';
import { storeApi } from '@/features/marketplace/api/store-api';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export type CampusStoreOverview = {
  /** `false` when ChangePay isn't configured on the API. */
  enabled: boolean;
  stores: FoodBusiness[];
  orders: FoodOrder[];
};

async function loadCampusStore(): Promise<CampusStoreOverview> {
  const status = await storeApi.getStatus();
  if (!status.enabled) return { enabled: false, stores: [], orders: [] };
  const [stores, orders] = await Promise.all([
    storeApi.listBusinesses(),
    // Order history is secondary; the shop stays usable without it.
    storeApi.listMyOrders().catch((): FoodOrder[] => []),
  ]);
  return { enabled: true, stores, orders };
}

/** ChangePay store availability, its businesses, and the student's past store orders. */
export function useCampusStore(): AsyncResource<CampusStoreOverview> {
  return useAsyncResource(useSignedInLoader(loadCampusStore), 'Could not load campus store.');
}
