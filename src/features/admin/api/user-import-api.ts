import * as FileSystem from 'expo-file-system/legacy';

import { CSV_MIME, XLSX_MIME } from '@/features/admin/constants/admin.constants';
import { importBatchResultSchema } from '@/features/admin/schemas/admin.schema';
import type { DirectoryImportFile, ImportBatchResult } from '@/features/admin/types/admin.types';
import { ensureReadableUploadUri, hasZipSignature, isExcelFile } from '@/features/admin/utils/xlsx-file';
import { authHeaders } from '@/lib/api/api-client';
import { uploadMultipart } from '@/lib/api/multipart-upload';
import { publicEnv } from '@/lib/config/public-env';

export const userImportApi = {
  /** Server-generated directory template as base64, or `null` to fall back to the bundled copy. */
  async fetchTemplateBase64(campusTenantId: string): Promise<string | null> {
    if (!FileSystem.cacheDirectory) return null;
    const tempPath = `${FileSystem.cacheDirectory}campus-directory-template-remote.xlsx`;
    try {
      await FileSystem.deleteAsync(tempPath, { idempotent: true });
      const result = await FileSystem.downloadAsync(`${publicEnv.apiUrl}/users/import/template`, tempPath, {
        headers: { Accept: XLSX_MIME, ...(await authHeaders({ tenantId: campusTenantId })) },
      });
      const ok = result.status >= 200 && result.status < 300 && (await hasZipSignature(tempPath));
      return ok ? await FileSystem.readAsStringAsync(tempPath, { encoding: FileSystem.EncodingType.Base64 }) : null;
    } catch {
      return null;
    } finally {
      await FileSystem.deleteAsync(tempPath, { idempotent: true }).catch(() => undefined);
    }
  },

  async uploadDirectory(campusTenantId: string, file: DirectoryImportFile): Promise<ImportBatchResult> {
    const excel = isExcelFile(file.name, file.mimeType);
    const fileName = file.name || (excel ? 'directory.xlsx' : 'directory.csv');
    const data = await uploadMultipart({
      path: '/users/import',
      fileUri: await ensureReadableUploadUri(file.uri, fileName),
      fileName,
      mimeType: file.mimeType || (excel ? XLSX_MIME : CSV_MIME),
      tenantId: campusTenantId,
    });
    return importBatchResultSchema.parse(data);
  },
};
