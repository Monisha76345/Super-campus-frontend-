import { marketplaceApi } from '@/features/marketplace/api/marketplace-api';
import type { CreateMarketplaceItemPayload, MarketplaceItem } from '@/features/marketplace/types/marketplace.types';
import { partitionPhotoUris } from '@/features/marketplace/utils/marketplace-filters';
import { useMutation } from '@/hooks/use-mutation';
import { uploadMediaBatch } from '@/lib/api/media-upload';

async function createListing(payload: CreateMarketplaceItemPayload): Promise<MarketplaceItem> {
  const { remote, local } = partitionPhotoUris(payload.images);
  const uploaded = local.length
    ? await uploadMediaBatch(local, { entityType: 'marketplace', entityId: 'listing' })
    : [];
  return marketplaceApi.create({ ...payload, images: [...remote, ...uploaded] });
}

export function useMarketplaceActions() {
  return {
    create: useMutation(createListing, 'Could not create listing. Please try again.'),
    updateStatus: useMutation(marketplaceApi.updateStatus, 'Could not update listing.'),
    toggleLike: useMutation(marketplaceApi.toggleLike, 'Could not update like.'),
    remove: useMutation(marketplaceApi.remove, 'Could not delete listing.'),
  };
}
