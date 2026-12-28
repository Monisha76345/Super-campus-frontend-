import { useCallback } from 'react';

import { useSignedInLoader } from '@/features/auth';
import { marketplaceApi } from '@/features/marketplace/api/marketplace-api';
import type { MarketplaceCategory, MarketplaceItem } from '@/features/marketplace/types/marketplace.types';
import { studentListings } from '@/features/marketplace/utils/marketplace-filters';
import { type AsyncResource, useAsyncResource } from '@/hooks/use-async-resource';

/** Official Campus Store listings published by administrators (marketplace_items). */
export function useCampusStoreListings(enabled: boolean): AsyncResource<MarketplaceItem[]> {
  const load = useCallback(async () => {
    return marketplaceApi.listItems({ listingType: 'CAMPUS_STORE' });
  }, []);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Could not load campus store products');
}

/** Student Buy & Sell listings for the chosen category / search. */
export function useBuySellListings(
  category: MarketplaceCategory,
  search: string,
  enabled: boolean,
): AsyncResource<MarketplaceItem[]> {
  const load = useCallback(async () => {
    const items = await marketplaceApi.listItems({ category, search, listingType: 'BUY_SELL' });
    return studentListings(items, search);
  }, [category, search]);
  return useAsyncResource(useSignedInLoader(load, enabled), 'Could not load listings');
}

export function useMyListings(enabled: boolean): AsyncResource<MarketplaceItem[]> {
  return useAsyncResource(useSignedInLoader(marketplaceApi.listMine, enabled), 'Could not load your listings');
}

/** Admin review queue; also drives the pending badge, so load it whenever the user is an admin. */
export function usePendingListings(enabled: boolean): AsyncResource<MarketplaceItem[]> {
  return useAsyncResource(useSignedInLoader(marketplaceApi.listPending, enabled), 'Could not load review queue');
}
