import * as LegacyFileSystem from 'expo-file-system/legacy';
import { Platform } from 'react-native';

import { authHeaders, type ApiRequestOptions, unwrapApiResponse } from '@/lib/api/api-client';
import { ApiError } from '@/lib/api/api-error';
import { publicEnv } from '@/lib/config/public-env';

export type MultipartUpload = {
  /** API path including any query string, e.g. `/users/import`. */
  path: string;
  fileUri: string;
  fileName: string;
  mimeType: string;
  fieldName?: string;
} & Pick<ApiRequestOptions, 'token' | 'tenantId'>;

/** Uploads one local file as `multipart/form-data`; returns the unwrapped `data` for Zod parsing. */
export async function uploadMultipart({
  path,
  fileUri,
  fileName,
  mimeType,
  fieldName = 'file',
  ...auth
}: MultipartUpload): Promise<unknown> {
  const url = `${publicEnv.apiUrl}${path}`;
  const headers = { Accept: 'application/json', ...(await authHeaders(auth)) };

  let status: number;
  let rawBody: string;
  try {
    if (Platform.OS === 'web') {
      const blob = await (await fetch(fileUri)).blob();
      const formData = new FormData();
      formData.append(fieldName, blob, fileName);
      const response = await fetch(url, { method: 'POST', headers, body: formData });
      status = response.status;
      rawBody = await response.text();
    } else {
      // Legacy uploadAsync: the newer File.upload fails with READ errors on picker content:// URIs.
      const result = await LegacyFileSystem.uploadAsync(url, fileUri, {
        httpMethod: 'POST',
        uploadType: LegacyFileSystem.FileSystemUploadType.MULTIPART,
        fieldName,
        mimeType,
        parameters: { filename: fileName },
        headers,
        sessionType: LegacyFileSystem.FileSystemSessionType.FOREGROUND,
      });
      status = result.status;
      rawBody = result.body ?? '';
    }
  } catch {
    throw new ApiError(`Cannot reach the server at ${publicEnv.apiUrl}. Check your network connection.`, 0);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    throw new ApiError(`Server returned status ${status}`, status);
  }
  return unwrapApiResponse(status, payload);
}
