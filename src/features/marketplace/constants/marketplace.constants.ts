export const MARKETPLACE_CATEGORIES = [
  'All',
  'Uncategorized',
  'Bags & Luggage',
  'Bicycles',
  'Books & Study Material',
  'Clothing & Accessories',
  'Electronics',
  'Furniture',
  'Instruments & Equipment',
  'Other',
  'Sports & Fitness',
  'Stationery',
] as const;

/** Category chips on the Buy & Sell tab (no "Uncategorized"). */
export const BUY_SELL_FILTER_CATEGORIES = MARKETPLACE_CATEGORIES.filter((category) => category !== 'Uncategorized');

export const MARKETPLACE_CONDITIONS = ['new', 'like new', 'good', 'fair', 'poor'] as const;
export const MARKETPLACE_STATUSES = ['PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'SOLD'] as const;
export const MARKETPLACE_LISTING_TYPES = ['CAMPUS_STORE', 'BUY_SELL'] as const;

/** Seller roles whose listings belong to the official store, never Buy & Sell. */
export const STORE_SELLER_ROLES = ['CAMPUS_ADMIN', 'ADMIN'] as const;

export const STORE_CATALOG_PAGE_SIZE = 50;
export const STORE_DELIVERY_TYPE = 'SELF_PICK_UP' as const;
