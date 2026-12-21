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

type RawResponse = { status: number; body: string };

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

  const formData = new FormData();
  if (Platform.OS === 'web') {
    formData.append(fieldName, await (await fetch(fileUri)).blob(), fileName);
  } else {
    // React Native's networking layer streams `{ uri }` parts from file:// and content:// URIs natively.
    formData.append(fieldName, { uri: fileUri, name: fileName, type: mimeType } as unknown as Blob);
  }
  formData.append('filename', fileName);

  let response: RawResponse;
  try {
    response = await postFormData(url, headers, formData);
  } catch (err) {
    console.error(`[multipart-upload] Upload to ${url} failed`, err);
    throw new ApiError(`Cannot reach the server at ${publicEnv.apiUrl}. Check your network connection.`, 0);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(response.body);
  } catch {
    throw new ApiError(`Server returned status ${response.status}`, response.status);
  }
  return unwrapApiResponse(response.status, payload);
}

/**
 * Uses XMLHttpRequest, not fetch: Expo replaces the global fetch with one that cannot send `{ uri }` parts,
 * and Expo Go's file-system module refuses to read the document picker's cache, so the file cannot be read in JS.
 */
function postFormData(url: string, headers: Record<string, string>, body: FormData): Promise<RawResponse> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open('POST', url);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.onload = () => resolve({ status: request.status, body: request.responseText });
    request.onerror = () => reject(new Error('Network request failed'));
    request.ontimeout = () => reject(new Error('Network request timed out'));
    request.send(body);
  });
}
