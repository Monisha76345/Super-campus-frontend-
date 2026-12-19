import { apiRequest } from '@/lib/api/api-client';

import {
  FoodBusiness,
  FoodBusinessList,
  FoodCart,
  FoodDeliveryType,
  FoodOrder,
  FoodOrderItemPayload,
  FoodPaymentType,
  FoodProductList,
  FoodStatus,
} from '../types/food-types';

function asBusinessList(data: FoodBusinessList | FoodBusiness[] | null | undefined): FoodBusiness[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

export async function fetchStoreStatusApi(token: string, tenantId: string): Promise<FoodStatus> {
  return apiRequest<FoodStatus>('/store/status', { token, tenantId });
}

export async function fetchStoreBusinessesApi(
  token: string,
  tenantId: string,
  search?: string,
): Promise<FoodBusiness[]> {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  const data = await apiRequest<FoodBusinessList | FoodBusiness[]>(`/store/businesses${qs}`, {
    token,
    tenantId,
  });
  return asBusinessList(data);
}

export async function fetchStoreProductsApi(
  token: string,
  tenantId: string,
  businessId: string,
  filter?: string,
): Promise<FoodProductList> {
  const params = new URLSearchParams({ pageSize: '50' });
  if (filter?.trim()) params.set('filter', filter.trim());
  return apiRequest<FoodProductList>(
    `/store/businesses/${businessId}/products?${params.toString()}`,
    { token, tenantId },
  );
}

export async function updateStoreCartApi(
  token: string,
  tenantId: string,
  payload: {
    business_id: string;
    delivery_type: FoodDeliveryType;
    order_items: FoodOrderItemPayload[];
    customer_note?: string;
  },
): Promise<FoodCart> {
  return apiRequest<FoodCart>('/store/cart', {
    method: 'PUT',
    token,
    tenantId,
    body: payload,
  });
}

export async function createStoreOrderApi(
  token: string,
  tenantId: string,
  payload: {
    business_id: string;
    checkout_id: string;
    delivery_type: FoodDeliveryType;
    payment_type: FoodPaymentType;
    order_items: FoodOrderItemPayload[];
    customer_note?: string;
  },
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>('/store/orders', {
    method: 'POST',
    token,
    tenantId,
    body: payload,
  });
}

export async function fetchStoreOrderApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>(`/store/orders/${orderId}`, { token, tenantId });
}

export async function fetchStoreRazorpayApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<Record<string, unknown>> {
  return apiRequest<Record<string, unknown>>(`/store/orders/${orderId}/razorpay`, {
    token,
    tenantId,
  });
}

export async function claimStoreCodPaymentApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>(`/store/orders/${orderId}/payment`, {
    method: 'POST',
    token,
    tenantId,
  });
}

export async function cancelStoreCheckoutApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>(`/store/orders/${orderId}/cancel-checkout`, {
    method: 'POST',
    token,
    tenantId,
  });
}

export async function fetchMyStoreOrdersApi(
  token: string,
  tenantId: string,
): Promise<FoodOrder[]> {
  const data = await apiRequest<{ results?: FoodOrder[] } | FoodOrder[]>('/store/orders', {
    token,
    tenantId,
  });
  if (Array.isArray(data)) return data;
  return data?.results ?? [];
}

export { formatPaise, newCheckoutId } from './food-api';
