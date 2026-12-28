import {
  marketplaceItemListSchema,
  marketplaceItemSchema,
  marketplaceLikeResultSchema,
} from '@/features/marketplace/schemas/marketplace.schema';
import type {
  CreateMarketplaceItemPayload,
  MarketplaceFilterParams,
  MarketplaceItem,
  MarketplaceLikeResult,
  MarketplaceStatus,
} from '@/features/marketplace/types/marketplace.types';
import { apiRequest } from '@/lib/api/api-client';

const itemPath = (itemId: string, suffix = '') => `/marketplace/items/${encodeURIComponent(itemId)}${suffix}`;

export const marketplaceApi = {
  async listItems(filters: MarketplaceFilterParams = {}): Promise<MarketplaceItem[]> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      const trimmed = typeof value === 'string' ? value.trim() : value;
      if (trimmed && trimmed !== 'All') params.set(key, trimmed);
    }
    const query = params.toString();
    return marketplaceItemListSchema.parse(await apiRequest<unknown>(`/marketplace/items${query ? `?${query}` : ''}`));
  },

  async listMine(): Promise<MarketplaceItem[]> {
    return marketplaceItemListSchema.parse(await apiRequest<unknown>('/marketplace/items/my'));
  },

  async listPending(): Promise<MarketplaceItem[]> {
    return marketplaceItemListSchema.parse(await apiRequest<unknown>('/marketplace/items/pending'));
  },

  async create(body: CreateMarketplaceItemPayload): Promise<MarketplaceItem> {
    return marketplaceItemSchema.parse(await apiRequest<unknown>('/marketplace/items', { method: 'POST', body }));
  },

  async updateStatus(itemId: string, status: MarketplaceStatus, rejectionReason?: string): Promise<MarketplaceItem> {
    const data = await apiRequest<unknown>(itemPath(itemId, '/status'), {
      method: 'PATCH',
      body: { status, rejectionReason },
    });
    return marketplaceItemSchema.parse(data);
  },

  async toggleLike(itemId: string): Promise<MarketplaceLikeResult> {
    return marketplaceLikeResultSchema.parse(await apiRequest<unknown>(itemPath(itemId, '/like'), { method: 'POST' }));
  },

  async remove(itemId: string): Promise<void> {
    await apiRequest<unknown>(itemPath(itemId), { method: 'DELETE' });
  },
};
