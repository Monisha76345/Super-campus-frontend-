import { z } from 'zod';

import { FOOD_DELIVERY_TYPES, FOOD_PAYMENT_TYPES } from '@/features/food/constants/food.constants';

// ChangePay payloads carry many optional fields; unknown keys are kept (`looseObject`).

export const foodStatusSchema = z.object({
  enabled: z.boolean(),
  clusterId: z.string().nullable(),
});

export const foodBusinessSchema = z.looseObject({
  business_id: z.string(),
  business_name: z.string(),
  is_open: z.boolean().optional(),
  base_type: z.string().optional(),
  has_delivery: z.boolean().optional(),
  has_self_pick_up: z.boolean().optional(),
  has_dine_in: z.boolean().optional(),
  description: z.string().nullish(),
  address: z.unknown().optional(),
  images: z.unknown().optional(),
  payment_info: z
    .object({
      can_pay_before_accept: z.boolean().optional(),
      pay_before_order_v2: z.record(z.string(), z.boolean()).optional(),
    })
    .optional(),
  cod_only: z.boolean().optional(),
  pay_via_credit_only: z.boolean().optional(),
});

const resultsOrArray = <TItem extends z.ZodType>(item: TItem) =>
  z
    .union([z.array(item), z.looseObject({ results: z.array(item).optional() })])
    .nullish()
    .transform((data) => (Array.isArray(data) ? data : (data?.results ?? [])));

export const foodBusinessListSchema = resultsOrArray(foodBusinessSchema);

export const foodSkuSchema = z.looseObject({
  sku_id: z.number(),
  sku_code: z.string().optional(),
  base_price: z.number().optional(),
  original_price: z.number().optional(),
  is_active: z.boolean().optional(),
  in_stock: z.boolean().optional(),
  images: z.unknown().optional(),
  product_images: z.unknown().optional(),
  image_url: z.string().nullish(),
  image: z.unknown().optional(),
});

export const foodProductSchema = z.looseObject({
  product_id: z.number(),
  product_name: z.string(),
  product_description: z.string().nullish(),
  is_active: z.boolean().optional(),
  in_stock: z.boolean().optional(),
  is_available: z.boolean().optional(),
  skus: z.array(foodSkuSchema).optional(),
  images: z.unknown().optional(),
  product_images: z.unknown().optional(),
  image_url: z.string().nullish(),
  image: z.unknown().optional(),
  thumbnail: z.unknown().optional(),
});

export const foodProductListSchema = z.looseObject({
  count: z.number().optional(),
  next: z.string().nullish(),
  previous: z.string().nullish(),
  results: z.array(foodProductSchema).optional(),
});

export const foodCartItemSchema = z.looseObject({
  sku_id: z.number(),
  quantity: z.number(),
  unit_price: z.number().optional(),
  product_name: z.string().optional(),
});

export const foodCartSchema = z.looseObject({
  cart_id: z.string().optional(),
  business_id: z.string().optional(),
  cart_items: z.array(foodCartItemSchema).optional(),
  item_total: z.number().optional(),
  other_charges: z.number().optional(),
  delivery_charges: z.number().optional(),
  offer_discount: z.number().optional(),
  product_discount: z.number().optional(),
  platform_charge: z.number().optional(),
  order_total: z.number().optional(),
  errors: z.array(z.unknown()).optional(),
});

export const foodRazorpayParamsSchema = z.looseObject({
  key: z.string().optional(),
  amount: z.number().optional(),
  name: z.string().optional(),
  order_id: z.string().optional(),
  timeout: z.number().optional(),
  currency: z.string().optional(),
  description: z.string().optional(),
  prefill: z
    .object({
      contact: z.string().nullish(),
      email: z.string().nullish(),
      name: z.string().nullish(),
    })
    .optional(),
});

export const foodOrderSchema = z.looseObject({
  order_id: z.string(),
  business_id: z.string().optional(),
  business_name: z.string().optional(),
  order_short_number: z.string().optional(),
  order_status: z.string().optional(),
  order_total: z.number().optional(),
  delivery_type: z.string().optional(),
  order_items: z.array(foodCartItemSchema).optional(),
  payment_info: z
    .looseObject({
      status: z.string().optional(),
      payment_type: z.string().optional(),
      amount: z.number().optional(),
      razorpay_params: foodRazorpayParamsSchema.optional(),
    })
    .optional(),
});

export const foodOrderListSchema = resultsOrArray(foodOrderSchema);

export const foodAddressSchema = z.looseObject({
  address_id: z.string(),
  address_name: z.string().optional(),
  pretty_address: z.string().optional(),
  lat: z.number().optional(),
  lon: z.number().optional(),
  geo_addr: z
    .object({
      house: z.string().optional(),
      city: z.string().optional(),
      state: z.string().optional(),
      pincode: z.string().optional(),
      landmark: z.string().optional(),
    })
    .optional(),
});

export const foodAddressListSchema = resultsOrArray(foodAddressSchema);

export const foodRazorpayCheckoutSessionSchema = z.object({
  ticket: z.string(),
  orderId: z.string(),
  checkoutPath: z.string(),
  params: foodRazorpayParamsSchema.optional(),
});

export const foodDeliveryTypeSchema = z.enum(FOOD_DELIVERY_TYPES);
export const foodPaymentTypeSchema = z.enum(FOOD_PAYMENT_TYPES);

export const createFoodAddressFormSchema = z.object({
  address_name: z.string().trim().min(1, 'Give this address a name'),
  pretty_address: z.string().trim().min(1, 'Enter the full address'),
  lat: z.number(),
  lon: z.number(),
  geo_addr: z.object({
    house: z.string().trim(),
    city: z.string().trim(),
    state: z.string().trim(),
    pincode: z.string().trim(),
    landmark: z.string().trim(),
  }),
});
