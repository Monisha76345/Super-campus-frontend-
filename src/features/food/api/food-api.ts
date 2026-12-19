import { apiRequest } from '@/lib/api/api-client';
import { publicEnv } from '@/lib/config/public-env';

import {
  CreateFoodAddressPayload,
  FoodAddress,
  FoodBusiness,
  FoodBusinessList,
  FoodCart,
  FoodDeliveryType,
  FoodOrder,
  FoodOrderItemPayload,
  FoodPaymentType,
  FoodProduct,
  FoodProductList,
  FoodRazorpayCheckoutSession,
  FoodRazorpayParams,
  FoodStatus,
} from '@/features/food/types/food.types';

function asBusinessList(data: FoodBusinessList | FoodBusiness[] | null | undefined): FoodBusiness[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

function asAddressList(data: FoodAddress[] | { results?: FoodAddress[] } | null | undefined): FoodAddress[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.results ?? [];
}

/** Pull the first usable http(s) image URL from ChangePay's flexible image fields. */
export function resolveFoodImageUrl(source: unknown, depth = 0): string | null {
  if (source == null || depth > 6) return null;
  if (typeof source === 'string') {
    const trimmed = source.trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    // Protocol-relative CDN URLs
    if (trimmed.startsWith('//') && trimmed.includes('.')) return `https:${trimmed}`;
    return null;
  }
  if (Array.isArray(source)) {
    for (const item of source) {
      const found = resolveFoodImageUrl(item, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof source === 'object') {
    const obj = source as Record<string, unknown>;
    const preferredKeys = [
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
    ];
    for (const key of preferredKeys) {
      if (key in obj) {
        const found = resolveFoodImageUrl(obj[key], depth + 1);
        if (found) return found;
      }
    }
    for (const value of Object.values(obj)) {
      const found = resolveFoodImageUrl(value, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

export function resolveProductImage(product: FoodProduct): string | null {
  const activeSku =
    product.skus?.find((s) => s.is_active !== false && s.in_stock !== false) ?? product.skus?.[0];
  return (
    resolveFoodImageUrl(product.product_images) ||
    resolveFoodImageUrl(product.images) ||
    resolveFoodImageUrl(product.image_url) ||
    resolveFoodImageUrl(product.image) ||
    resolveFoodImageUrl(product.thumbnail) ||
    resolveFoodImageUrl(activeSku?.product_images) ||
    resolveFoodImageUrl(activeSku?.images) ||
    resolveFoodImageUrl(activeSku?.image_url) ||
    resolveFoodImageUrl(activeSku?.image) ||
    resolveFoodImageUrl(product.skus)
  );
}

export async function fetchFoodStatusApi(token: string, tenantId: string): Promise<FoodStatus> {
  return apiRequest<FoodStatus>('/food/status', { token, tenantId });
}

export async function fetchFoodBusinessesApi(
  token: string,
  tenantId: string,
  search?: string,
): Promise<FoodBusiness[]> {
  const qs = search ? `?search=${encodeURIComponent(search)}` : '';
  const data = await apiRequest<FoodBusinessList | FoodBusiness[]>(`/food/businesses${qs}`, {
    token,
    tenantId,
  });
  return asBusinessList(data);
}

export async function fetchFoodBusinessApi(
  token: string,
  tenantId: string,
  businessId: string,
): Promise<FoodBusiness> {
  return apiRequest<FoodBusiness>(`/food/businesses/${businessId}`, { token, tenantId });
}

export async function fetchFoodProductsApi(
  token: string,
  tenantId: string,
  businessId: string,
): Promise<FoodProductList> {
  return apiRequest<FoodProductList>(`/food/businesses/${businessId}/products?pageSize=50`, {
    token,
    tenantId,
  });
}

export async function fetchFoodAddressesApi(token: string, tenantId: string): Promise<FoodAddress[]> {
  const data = await apiRequest<FoodAddress[] | { results?: FoodAddress[] }>('/food/addresses', {
    token,
    tenantId,
  });
  return asAddressList(data);
}

export async function createFoodAddressApi(
  token: string,
  tenantId: string,
  payload: CreateFoodAddressPayload,
): Promise<FoodAddress> {
  return apiRequest<FoodAddress>('/food/addresses', {
    method: 'POST',
    token,
    tenantId,
    body: payload,
  });
}

export async function updateFoodCartApi(
  token: string,
  tenantId: string,
  payload: {
    business_id: string;
    delivery_type: FoodDeliveryType;
    order_items: FoodOrderItemPayload[];
    delivery_address_id?: string;
    customer_note?: string;
  },
): Promise<FoodCart> {
  return apiRequest<FoodCart>('/food/cart', {
    method: 'PUT',
    token,
    tenantId,
    body: payload,
  });
}

export async function createFoodOrderApi(
  token: string,
  tenantId: string,
  payload: {
    business_id: string;
    checkout_id: string;
    delivery_type: FoodDeliveryType;
    payment_type: FoodPaymentType;
    order_items: FoodOrderItemPayload[];
    delivery_address_id?: string;
    customer_note?: string;
  },
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>('/food/orders', {
    method: 'POST',
    token,
    tenantId,
    body: payload,
  });
}

export async function fetchFoodOrderApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>(`/food/orders/${orderId}`, { token, tenantId });
}

export async function fetchFoodRazorpayApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodRazorpayParams> {
  return apiRequest<FoodRazorpayParams>(`/food/orders/${orderId}/razorpay`, {
    token,
    tenantId,
  });
}

export async function createFoodRazorpayCheckoutSessionApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodRazorpayCheckoutSession> {
  return apiRequest<FoodRazorpayCheckoutSession>(`/food/orders/${orderId}/razorpay/session`, {
    method: 'POST',
    token,
    tenantId,
  });
}

export function foodRazorpayCheckoutUrl(ticket: string): string {
  return `${publicEnv.apiUrl}/food/public/razorpay-checkout/${encodeURIComponent(ticket)}`;
}

export async function cancelFoodCheckoutApi(
  token: string,
  tenantId: string,
  orderId: string,
): Promise<FoodOrder> {
  return apiRequest<FoodOrder>(`/food/orders/${orderId}/cancel-checkout`, {
    method: 'POST',
    token,
    tenantId,
  });
}

export async function fetchMyFoodOrdersApi(token: string, tenantId: string): Promise<FoodOrder[]> {
  const data = await apiRequest<{ results?: FoodOrder[] } | FoodOrder[]>('/food/orders', {
    token,
    tenantId,
  });
  if (Array.isArray(data)) return data;
  return data?.results ?? [];
}

export function formatPaise(paise?: number | null): string {
  if (paise == null || Number.isNaN(paise)) return '—';
  return `₹${(paise / 100).toFixed(2)}`;
}

/** RFC 4122 UUID v4 — required by ChangePay / Nest `@IsUUID()` on checkout_id. */
export function newCheckoutId(): string {
  const c = typeof globalThis !== 'undefined' ? (globalThis as { crypto?: Crypto }).crypto : undefined;
  if (c && typeof c.randomUUID === 'function') {
    return c.randomUUID();
  }
  if (c && typeof c.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    c.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
  }
  // Last-resort UUID v4 (Math.random) — still a valid UUID string for validation
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const n = (Math.random() * 16) | 0;
    const v = ch === 'x' ? n : (n & 0x3) | 0x8;
    return v.toString(16);
  });
}
