export {
  MarketplaceCategory,
  MarketplaceCondition,
  MarketplaceListingType,
  MarketplaceStatus,
} from '../enum/marketplace.enums';

import type {
  MarketplaceCategory,
  MarketplaceCondition,
  MarketplaceListingType,
  MarketplaceStatus,
} from '../enum/marketplace.enums';

export interface MarketplaceItem {
  id: string;
  campusId: string;
  title: string;
  description: string;
  price: number;
  condition: MarketplaceCondition;
  category: MarketplaceCategory;
  images: string[];
  sellerId: string;
  sellerName: string;
  sellerRole: string;
  listingType?: MarketplaceListingType | string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  status: MarketplaceStatus;
  rejectionReason?: string | null;
  approvedBy?: string | null;
  approvedAt?: string | null;
  likeCount: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMarketplaceItemPayload {
  title: string;
  description: string;
  price: number;
  condition: MarketplaceCondition;
  category: MarketplaceCategory;
  listingType?: MarketplaceListingType | string;
  images?: string[];
  contactPhone?: string;
  contactEmail?: string;
}

export interface MarketplaceFilterParams {
  category?: string;
  condition?: MarketplaceCondition;
  search?: string;
  status?: MarketplaceStatus;
  sellerRole?: string;
  listingType?: MarketplaceListingType | string;
}
