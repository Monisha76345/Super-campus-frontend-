import {
  directoryRecordSchema,
  pendingAlumniListSchema,
} from '@/features/admin/schemas/admin.schema';
import type { DirectoryRecord, PendingAlumnus } from '@/features/admin/types/admin.types';
import { apiRequest } from '@/lib/api/api-client';
import { firstPageParams } from '@/lib/api/pagination';
import { PENDING_ALUMNI_PAGE_SIZE } from '@/features/admin/constants/admin.constants';

function directoryPath(usn: string, suffix = ''): string {
  return `/users/directory/${encodeURIComponent(usn.trim())}${suffix}`;
}

/** Campus directory admin endpoints. `campusTenantId` scopes platform super admins to one campus. */
export const directoryApi = {
  async getByUsn(campusTenantId: string, usn: string): Promise<DirectoryRecord> {
    return directoryRecordSchema.parse(await apiRequest<unknown>(directoryPath(usn), { tenantId: campusTenantId }));
  },

  async setParentPhone(campusTenantId: string, usn: string, parentPhone: string): Promise<DirectoryRecord> {
    const data = await apiRequest<unknown>(directoryPath(usn, '/parent-phone'), {
      method: 'PATCH',
      tenantId: campusTenantId,
      body: { parentPhone },
    });
    return directoryRecordSchema.parse(data);
  },

  async listPendingAlumni(campusTenantId: string): Promise<PendingAlumnus[]> {
    const params = firstPageParams({}, PENDING_ALUMNI_PAGE_SIZE);
    const data = await apiRequest<unknown>(`/users/alumni/pending?${params.toString()}`, { tenantId: campusTenantId });
    return pendingAlumniListSchema.parse(data);
  },

  async approveAlumnus(campusTenantId: string, usn: string): Promise<void> {
    await apiRequest<unknown>(directoryPath(usn, '/alumni/approve'), { method: 'POST', tenantId: campusTenantId });
  },

  async rejectAlumnus(campusTenantId: string, usn: string): Promise<void> {
    await apiRequest<unknown>(directoryPath(usn, '/alumni/reject'), { method: 'POST', tenantId: campusTenantId });
  },
};
