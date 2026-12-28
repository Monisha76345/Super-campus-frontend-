import { FOOD_MENU_PAGE_SIZE } from '@/features/food/constants/food.constants';
import {
  foodAddressListSchema,
  foodAddressSchema,
  foodBusinessListSchema,
  foodBusinessSchema,
  foodCartSchema,
  foodOrderListSchema,
  foodOrderSchema,
  foodProductListSchema,
  foodRazorpayCheckoutSessionSchema,
  foodRazorpayParamsSchema,
  foodStatusSchema,
} from '@/features/food/schemas/food.schema';
import type {
  CreateFoodAddressPayload,
  FoodAddress,
  FoodBusiness,
  FoodCart,
  FoodCartPayload,
  FoodOrder,
  FoodOrderPayload,
  FoodProductList,
  FoodRazorpayCheckoutSession,
  FoodRazorpayParams,
  FoodStatus,
} from '@/features/food/types/food.types';
import { apiRequest } from '@/lib/api/api-client';
import { publicEnv } from '@/lib/config/public-env';

function orderPath(orderId: string, suffix = ''): string {
  return `/food/orders/${encodeURIComponent(orderId)}${suffix}`;
}

export const foodApi = {
  async getStatus(): Promise<FoodStatus> {
    return foodStatusSchema.parse(await apiRequest<unknown>('/food/status'));
  },

  async listBusinesses(search?: string): Promise<FoodBusiness[]> {
    const params = new URLSearchParams();
    if (search?.trim()) params.set('search', search.trim());
    const query = params.toString();
    return foodBusinessListSchema.parse(await apiRequest<unknown>(`/food/businesses${query ? `?${query}` : ''}`));
  },

  async getBusiness(businessId: string): Promise<FoodBusiness> {
    return foodBusinessSchema.parse(await apiRequest<unknown>(`/food/businesses/${encodeURIComponent(businessId)}`));
  },

  async listProducts(businessId: string): Promise<FoodProductList> {
    const params = new URLSearchParams({ pageSize: String(FOOD_MENU_PAGE_SIZE) });
    const data = await apiRequest<unknown>(
      `/food/businesses/${encodeURIComponent(businessId)}/products?${params.toString()}`,
    );
    return foodProductListSchema.parse(data);
  },

  async listAddresses(): Promise<FoodAddress[]> {
    return foodAddressListSchema.parse(await apiRequest<unknown>('/food/addresses'));
  },

  async createAddress(body: CreateFoodAddressPayload): Promise<FoodAddress> {
    return foodAddressSchema.parse(await apiRequest<unknown>('/food/addresses', { method: 'POST', body }));
  },

  async updateCart(body: FoodCartPayload): Promise<FoodCart> {
    return foodCartSchema.parse(await apiRequest<unknown>('/food/cart', { method: 'PUT', body }));
  },

  async createOrder(body: FoodOrderPayload): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>('/food/orders', { method: 'POST', body }));
  },

  async getOrder(orderId: string): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>(orderPath(orderId)));
  },

  async getRazorpayParams(orderId: string): Promise<FoodRazorpayParams> {
    return foodRazorpayParamsSchema.parse(await apiRequest<unknown>(orderPath(orderId, '/razorpay')));
  },

  async createRazorpayCheckoutSession(orderId: string): Promise<FoodRazorpayCheckoutSession> {
    const data = await apiRequest<unknown>(orderPath(orderId, '/razorpay/session'), { method: 'POST' });
    return foodRazorpayCheckoutSessionSchema.parse(data);
  },

  razorpayCheckoutUrl(ticket: string): string {
    return `${publicEnv.apiUrl}/food/public/razorpay-checkout/${encodeURIComponent(ticket)}`;
  },

  async cancelCheckout(orderId: string): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>(orderPath(orderId, '/cancel-checkout'), { method: 'POST' }));
  },

  async listMyOrders(): Promise<FoodOrder[]> {
    return foodOrderListSchema.parse(await apiRequest<unknown>('/food/orders'));
  },
};
