import { useSignedInLoader } from '@/features/auth';
import { foodApi } from '@/features/food/api/food-api';
import type { FoodAddress } from '@/features/food/types/food.types';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Saved delivery addresses; only loaded once delivery is possible. */
export function useFoodAddresses(enabled: boolean): AsyncResource<FoodAddress[]> {
  return useAsyncResource(
    useSignedInLoader(foodApi.listAddresses, enabled),
    'Could not load delivery addresses.',
  );
}
