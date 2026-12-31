import {
  type FoodBusiness,
  foodBusinessListSchema,
  type FoodCart,
  type FoodCartPayload,
  foodCartSchema,
  type FoodOrder,
  foodOrderListSchema,
  type FoodOrderPayload,
  foodOrderSchema,
  type FoodProductList,
  foodProductListSchema,
  type FoodRazorpayCheckoutSession,
  foodRazorpayCheckoutSessionSchema,
  type FoodRazorpayParams,
  foodRazorpayParamsSchema,
  type FoodStatus,
  foodStatusSchema,
} from '@/features/food';
import { STORE_CATALOG_PAGE_SIZE } from '@/features/marketplace/constants/marketplace.constants';
import { apiRequest } from '@/lib/api/api-client';

function orderPath(orderId: string, suffix = ''): string {
  return `/store/orders/${encodeURIComponent(orderId)}${suffix}`;
}

/** Official campus store (ChangePay); shares the food ordering contract under `/store`. */
export const storeApi = {
  async getStatus(): Promise<FoodStatus> {
    return foodStatusSchema.parse(await apiRequest<unknown>('/store/status'));
  },

  async listBusinesses(): Promise<FoodBusiness[]> {
    return foodBusinessListSchema.parse(await apiRequest<unknown>('/store/businesses'));
  },

  async listProducts(businessId: string, filter?: string): Promise<FoodProductList> {
    const params = new URLSearchParams({ pageSize: String(STORE_CATALOG_PAGE_SIZE) });
    if (filter?.trim()) params.set('filter', filter.trim());
    const data = await apiRequest<unknown>(
      `/store/businesses/${encodeURIComponent(businessId)}/products?${params.toString()}`,
    );
    return foodProductListSchema.parse(data);
  },

  async updateCart(body: FoodCartPayload): Promise<FoodCart> {
    return foodCartSchema.parse(await apiRequest<unknown>('/store/cart', { method: 'PUT', body }));
  },

  async createOrder(body: FoodOrderPayload): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>('/store/orders', { method: 'POST', body }));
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

  async claimCodPayment(orderId: string): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>(orderPath(orderId, '/payment'), { method: 'POST' }));
  },

  async cancelCheckout(orderId: string): Promise<FoodOrder> {
    return foodOrderSchema.parse(await apiRequest<unknown>(orderPath(orderId, '/cancel-checkout'), { method: 'POST' }));
  },

  async listMyOrders(): Promise<FoodOrder[]> {
    return foodOrderListSchema.parse(await apiRequest<unknown>('/store/orders'));
  },
};
