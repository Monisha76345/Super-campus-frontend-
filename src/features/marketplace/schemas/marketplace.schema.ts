import { z } from 'zod';

import {
  MARKETPLACE_CATEGORIES,
  MARKETPLACE_CONDITIONS,
  MARKETPLACE_LISTING_TYPES,
  MARKETPLACE_STATUSES,
} from '@/features/marketplace/constants/marketplace.constants';

export const marketplaceCategorySchema = z.enum(MARKETPLACE_CATEGORIES);
export const marketplaceConditionSchema = z.enum(MARKETPLACE_CONDITIONS);
export const marketplaceStatusSchema = z.enum(MARKETPLACE_STATUSES);
export const marketplaceListingTypeSchema = z.enum(MARKETPLACE_LISTING_TYPES);

export const marketplaceItemSchema = z.object({
  id: z.string(),
  campusId: z.string(),
  title: z.string(),
  description: z.string().nullish().transform((value) => value ?? ''),
  price: z.coerce.number(),
  condition: marketplaceConditionSchema.catch('good'),
  category: marketplaceCategorySchema.catch('Uncategorized'),
  images: z.array(z.string()).nullish().transform((value) => value ?? []),
  sellerId: z.string(),
  sellerName: z.string(),
  sellerRole: z.string(),
  listingType: z.string().nullish(),
  contactPhone: z.string().nullish(),
  contactEmail: z.string().nullish(),
  status: marketplaceStatusSchema,
  rejectionReason: z.string().nullish(),
  approvedBy: z.string().nullish(),
  approvedAt: z.string().nullish(),
  likeCount: z.coerce.number(),
  isLiked: z.union([z.boolean(), z.number()]).transform(Boolean),
  createdAt: z.string(),
  updatedAt: z.string(),
});

export const marketplaceItemListSchema = z.array(marketplaceItemSchema);

export const marketplaceLikeResultSchema = z.object({
  liked: z.boolean(),
  likeCount: z.number(),
});

export const MAX_LISTING_PHOTOS = 4;

export const createListingFormSchema = z.object({
  title: z.string().trim().min(1, 'Please enter a title for your listing.'),
  description: z
    .string()
    .trim()
    .transform((value) => value || 'No description provided'),
  price: z
    .string()
    .trim()
    .min(1, 'Please enter a valid price in ₹.')
    .transform(Number)
    .pipe(z.number({ error: 'Please enter a valid price in ₹.' }).min(0, 'Please enter a valid price in ₹.')),
  condition: marketplaceConditionSchema,
  category: marketplaceCategorySchema,
  listingType: marketplaceListingTypeSchema,
  contactPhone: z
    .string()
    .trim()
    .transform((value) => value || undefined),
  contactEmail: z
    .string()
    .trim()
    .transform((value) => value || undefined),
  images: z.array(z.string()).max(MAX_LISTING_PHOTOS, `You can upload a maximum of ${MAX_LISTING_PHOTOS} photos.`),
});
