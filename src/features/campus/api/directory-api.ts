import { apiRequest } from '@/lib/api/api-client';

interface SessionAuth {
  token: string;
  tenantId: string;
}

export interface DirectoryRecord {
  usn: string;
  fullName: string;
  collegeEmail: string;
  mobile: string | null;
  parentPhone: string | null;
  role: string;
  isHostelite: boolean;
  status: string;
}

export const directoryApi = {
  getByUsn(auth: SessionAuth, usn: string): Promise<DirectoryRecord> {
    return apiRequest<DirectoryRecord>(`/users/directory/${encodeURIComponent(usn.trim())}`, {
      token: auth.token,
      tenantId: auth.tenantId,
    });
  },

  setParentPhone(auth: SessionAuth, usn: string, parentPhone: string): Promise<DirectoryRecord> {
    return apiRequest<DirectoryRecord>(
      `/users/directory/${encodeURIComponent(usn.trim())}/parent-phone`,
      {
        method: 'PATCH',
        token: auth.token,
        tenantId: auth.tenantId,
        body: { parentPhone },
      },
    );
  },
};
