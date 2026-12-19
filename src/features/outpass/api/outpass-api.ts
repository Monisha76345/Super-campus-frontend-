import {
  gateScanResultSchema,
  outpassItemSchema,
  outpassPageSchema,
  outpassPrefillSchema,
} from '@/features/outpass/schemas/outpass.schema';
import type {
  CreateOutpassInput,
  GateScanInput,
  GateScanResult,
  OutpassItem,
  OutpassPrefill,
  ReviewOutpassInput,
} from '@/features/outpass/types/outpass.types';
import { apiRequest } from '@/lib/api/api-client';
import { firstPageParams } from '@/lib/api/pagination';

export const outpassApi = {
  async getPrefill(): Promise<OutpassPrefill> {
    return outpassPrefillSchema.parse(await apiRequest<unknown>('/outpass/prefill'));
  },

  async getMyRequests(): Promise<OutpassItem[]> {
    const data = await apiRequest<unknown>(`/outpass/my-requests?${firstPageParams().toString()}`);
    return outpassPageSchema.parse(data).data;
  },

  async createRequest(body: CreateOutpassInput): Promise<OutpassItem> {
    return outpassItemSchema.parse(await apiRequest<unknown>('/outpass', { method: 'POST', body }));
  },

  async getById(id: string): Promise<OutpassItem> {
    return outpassItemSchema.parse(await apiRequest<unknown>(`/outpass/${encodeURIComponent(id)}`));
  },

  async cancelRequest(id: string): Promise<OutpassItem> {
    const data = await apiRequest<unknown>(`/outpass/${encodeURIComponent(id)}/cancel`, { method: 'PATCH' });
    return outpassItemSchema.parse(data);
  },

  async getAdminRequests(): Promise<OutpassItem[]> {
    const data = await apiRequest<unknown>(`/outpass/admin/requests?${firstPageParams().toString()}`);
    return outpassPageSchema.parse(data).data;
  },

  async reviewRequest(id: string, body: ReviewOutpassInput): Promise<OutpassItem> {
    const data = await apiRequest<unknown>(`/outpass/${encodeURIComponent(id)}/review`, {
      method: 'PATCH',
      body,
    });
    return outpassItemSchema.parse(data);
  },

  async gateScan(body: GateScanInput): Promise<GateScanResult> {
    return gateScanResultSchema.parse(await apiRequest<unknown>('/outpass/gate-scan', { method: 'POST', body }));
  },
};
