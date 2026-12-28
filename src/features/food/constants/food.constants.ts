export const FOOD_DELIVERY_TYPES = ['SELF_PICK_UP', 'DA_DELIVERY', 'DINE_IN'] as const;
export const FOOD_PAYMENT_TYPES = ['RAZORPAY', 'COD'] as const;

/** Products requested per business menu page. */
export const FOOD_MENU_PAGE_SIZE = 50;
export const PAISE_PER_RUPEE = 100;
/** Characters of the order UUID shown when ChangePay sends no short order number. */
export const ORDER_SHORT_ID_LENGTH = 8;

/** Max nesting followed when hunting for an image URL inside ChangePay payloads. */
export const IMAGE_SEARCH_MAX_DEPTH = 6;
export const IMAGE_URL_KEYS = [
  'url',
  'image_url',
  'imageUrl',
  'secure_url',
  'public_url',
  'file_url',
  'download_url',
  'src',
  'thumbnail',
  'thumb',
  'medium',
  'large',
  'original',
  'image',
  'images',
  'product_images',
  'photo',
  'photos',
] as const;

export const FOOD_PAYMENT_RETURN_URL = 'supercampus://food-payment';

/** Location used for campus delivery addresses created in the app. */
export const CAMPUS_ADDRESS_DEFAULTS = {
  lat: 13.128,
  lon: 77.587,
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560064',
} as const;
