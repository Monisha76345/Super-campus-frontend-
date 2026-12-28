import type { z } from 'zod';

import type {
  createFoodAddressFormSchema,
  foodAddressSchema,
  foodBusinessSchema,
  foodCartItemSchema,
  foodCartSchema,
  foodDeliveryTypeSchema,
  foodOrderSchema,
  foodPaymentTypeSchema,
  foodProductListSchema,
  foodProductSchema,
  foodRazorpayCheckoutSessionSchema,
  foodRazorpayParamsSchema,
  foodSkuSchema,
  foodStatusSchema,
} from '@/features/food/schemas/food.schema';

export type FoodStatus = z.infer<typeof foodStatusSchema>;
export type FoodBusiness = z.infer<typeof foodBusinessSchema>;
export type FoodSku = z.infer<typeof foodSkuSchema>;
export type FoodProduct = z.infer<typeof foodProductSchema>;
export type FoodProductList = z.infer<typeof foodProductListSchema>;
export type FoodCartItem = z.infer<typeof foodCartItemSchema>;
export type FoodCart = z.infer<typeof foodCartSchema>;
export type FoodRazorpayParams = z.infer<typeof foodRazorpayParamsSchema>;
export type FoodOrder = z.infer<typeof foodOrderSchema>;
export type FoodAddress = z.infer<typeof foodAddressSchema>;
export type FoodRazorpayCheckoutSession = z.infer<typeof foodRazorpayCheckoutSessionSchema>;
export type FoodDeliveryType = z.infer<typeof foodDeliveryTypeSchema>;
export type FoodPaymentType = z.infer<typeof foodPaymentTypeSchema>;
export type CreateFoodAddressPayload = z.infer<typeof createFoodAddressFormSchema>;

export type FoodOrderItemPayload = {
  sku_id: number;
  quantity: number;
};

export type FoodCartPayload = {
  business_id: string;
  delivery_type: FoodDeliveryType;
  order_items: FoodOrderItemPayload[];
  delivery_address_id?: string;
  customer_note?: string;
};

export type FoodOrderPayload = FoodCartPayload & {
  checkout_id: string;
  payment_type: FoodPaymentType;
};

/** Cart line kept on the device before checkout. */
export type LocalCartLine = {
  skuId: number;
  productName: string;
  quantity: number;
  unitPricePaise: number;
  imageUrl?: string | null;
};
