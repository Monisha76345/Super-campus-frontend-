import { STORE_SELLER_ROLES } from '@/features/marketplace/constants/marketplace.constants';
import type { MarketplaceItem } from '@/features/marketplace/types/marketplace.types';

/** Campus admins sell through the official store; their listings are badged as official. */
export const isStoreSellerRole = (role: string | null | undefined) =>
  (STORE_SELLER_ROLES as readonly string[]).includes((role ?? '').toUpperCase());

/** Student-to-student listings only: drops official store items and anything sold by campus admins. */
export function studentListings(items: MarketplaceItem[], search: string): MarketplaceItem[] {
  const query = search.trim().toLowerCase();
  return items.filter((item) => {
    if ((item.listingType ?? '').toUpperCase() === 'CAMPUS_STORE') return false;
    if (isStoreSellerRole(item.sellerRole)) return false;
    if (!query) return true;
    return [item.title, item.description, item.category, item.sellerName].some((field) =>
      field?.toLowerCase().includes(query),
    );
  });
}

/** Splits picked photo URIs into already-hosted URLs and local files that still need uploading. */
export function partitionPhotoUris(uris: string[]): { remote: string[]; local: string[] } {
  const isRemote = (uri: string) => uri.startsWith('http://') || uri.startsWith('https://');
  return { remote: uris.filter(isRemote), local: uris.filter((uri) => !isRemote(uri)) };
}
