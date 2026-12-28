import type { z } from 'zod';

import type {
  createListingFormSchema,
  marketplaceCategorySchema,
  marketplaceConditionSchema,
  marketplaceItemSchema,
  marketplaceLikeResultSchema,
  marketplaceListingTypeSchema,
  marketplaceStatusSchema,
} from '@/features/marketplace/schemas/marketplace.schema';

export type MarketplaceCategory = z.infer<typeof marketplaceCategorySchema>;
export type MarketplaceCondition = z.infer<typeof marketplaceConditionSchema>;
export type MarketplaceStatus = z.infer<typeof marketplaceStatusSchema>;
export type MarketplaceListingType = z.infer<typeof marketplaceListingTypeSchema>;
export type MarketplaceItem = z.infer<typeof marketplaceItemSchema>;
export type MarketplaceLikeResult = z.infer<typeof marketplaceLikeResultSchema>;
export type CreateListingFormInput = z.input<typeof createListingFormSchema>;
export type CreateMarketplaceItemPayload = z.output<typeof createListingFormSchema>;

export type MarketplaceFilterParams = {
  category?: MarketplaceCategory;
  condition?: MarketplaceCondition;
  search?: string;
  status?: MarketplaceStatus;
  sellerRole?: string;
  listingType?: MarketplaceListingType;
};
