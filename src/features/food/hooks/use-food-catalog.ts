import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { foodApi } from '@/features/food/api/food-api';
import type { FoodBusiness, FoodOrder } from '@/features/food/types/food.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

export type FoodCatalog = {
  /** `false` when ChangePay is not configured on the backend. */
  enabled: boolean;
  stores: FoodBusiness[];
  orders: FoodOrder[];
};

/** ChangePay availability, campus kitchens, and the student's recent food orders. */
export function useFoodCatalog(): AsyncResource<FoodCatalog> {
  const loadCatalog = useCallback(async (): Promise<FoodCatalog> => {
    const status = await foodApi.getStatus();
    if (!status.enabled) return { enabled: false, stores: [], orders: [] };
    const [stores, orders] = await Promise.all([
      foodApi.listBusinesses(),
      foodApi.listMyOrders().catch((): FoodOrder[] => []),
    ]);
    return { enabled: true, stores, orders };
  }, []);
  return useAsyncResource(useSignedInLoader(loadCatalog), 'Could not load food stores.');
}
