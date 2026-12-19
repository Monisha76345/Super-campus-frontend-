import { foodApi } from '@/features/food/api/food-api';
import type { FoodBusiness, FoodProduct } from '@/features/food/types/food.types';
import { type Mutation, useMutation } from '@/hooks/use-mutation';

export type FoodStoreMenu = {
  business: FoodBusiness;
  products: FoodProduct[];
};

async function loadStoreMenu(store: FoodBusiness): Promise<FoodStoreMenu> {
  const [catalog, business] = await Promise.all([
    foodApi.listProducts(store.business_id),
    foodApi.getBusiness(store.business_id).catch(() => store),
  ]);
  return { business, products: catalog.results ?? [] };
}

/** Opens a kitchen: fresh business details plus its menu. */
export function useFoodStoreMenu(): Mutation<[FoodBusiness], FoodStoreMenu> {
  return useMutation(loadStoreMenu, 'Could not load menu.');
}
