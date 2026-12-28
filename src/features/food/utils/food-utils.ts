import {
  IMAGE_SEARCH_MAX_DEPTH,
  IMAGE_URL_KEYS,
  ORDER_SHORT_ID_LENGTH,
  PAISE_PER_RUPEE,
} from '@/features/food/constants/food.constants';
import type { FoodCartItem, FoodOrder, FoodProduct, LocalCartLine } from '@/features/food/types/food.types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Pull the first usable http(s) image URL from ChangePay's flexible image fields. */
export function resolveFoodImageUrl(source: unknown, depth = 0): string | null {
  if (source == null || depth > IMAGE_SEARCH_MAX_DEPTH) return null;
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
  if (isRecord(source)) {
    for (const key of IMAGE_URL_KEYS) {
      if (key in source) {
        const found = resolveFoodImageUrl(source[key], depth + 1);
        if (found) return found;
      }
    }
    for (const value of Object.values(source)) {
      const found = resolveFoodImageUrl(value, depth + 1);
      if (found) return found;
    }
  }
  return null;
}

export function resolveProductImage(product: FoodProduct): string | null {
  const activeSku =
    product.skus?.find((sku) => sku.is_active !== false && sku.in_stock !== false) ?? product.skus?.[0];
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

export function formatPaise(paise?: number | null): string {
  if (paise == null || Number.isNaN(paise)) return '—';
  return `₹${(paise / PAISE_PER_RUPEE).toFixed(2)}`;
}

export function foodOrderNumber(order: FoodOrder): string {
  return order.order_short_number || order.order_id.slice(0, ORDER_SHORT_ID_LENGTH);
}

export function foodLineTotalPaise(item: FoodCartItem): number | null {
  return item.unit_price == null ? null : item.unit_price * item.quantity;
}

/** `CUSTOMER_PENDING` → `Customer pending`. */
export function foodStatusLabel(code?: string | null): string {
  if (!code) return 'Unknown';
  const words = code.replace(/_/g, ' ').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** ChangePay may omit names or prices on order lines; fill them from the cart the student just paid for. */
export function withCartItemDetails(order: FoodOrder, cart: LocalCartLine[]): FoodOrder {
  const cartBySku = new Map(cart.map((line) => [line.skuId, line]));
  const items: FoodCartItem[] = order.order_items?.length
    ? order.order_items
    : cart.map((line) => ({ sku_id: line.skuId, quantity: line.quantity }));
  return {
    ...order,
    order_items: items.map((item) => {
      const line = cartBySku.get(item.sku_id);
      return {
        ...item,
        product_name: item.product_name || line?.productName,
        unit_price: item.unit_price ?? line?.unitPricePaise,
      };
    }),
  };
}

/** RFC 4122 UUID v4 — required by ChangePay / Nest `@IsUUID()` on checkout_id. */
export function newCheckoutId(): string {
  const cryptoApi: Crypto | undefined = globalThis.crypto;
  if (cryptoApi && typeof cryptoApi.randomUUID === 'function') {
    return cryptoApi.randomUUID();
  }
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    cryptoApi.getRandomValues(bytes);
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
