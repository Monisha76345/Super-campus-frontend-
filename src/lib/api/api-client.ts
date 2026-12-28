import { publicEnv } from '@/lib/config/public-env';
import { sessionStorage } from '@/lib/storage/session-storage';
import { ApiError } from '@/lib/api/api-error';
import { authEvents } from '@/lib/api/auth-events';
import { apiPaginationSchema, MAX_PAGE_LIMIT } from '@/lib/api/pagination';
import type { ApiPagination, ApiResult } from '@/types/pagination.types';

type ApiEnvelope = {
  success?: boolean;
  message?: string | string[];
  data?: unknown;
  errorCode?: string | null;
};

export type ApiRequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  /** Overrides the signed-in session's token (e.g. before the session is saved). */
  token?: string;
  /** Overrides the signed-in session's tenant (e.g. login, campus-scoped admin calls). */
  tenantId?: string;
};

type StoredCredentials = { token?: string; tenantId?: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readMessage(body: ApiEnvelope, fallback: string): string {
  if (Array.isArray(body.message)) {
    return body.message.join(', ');
  }
  if (typeof body.message === 'string' && body.message.trim()) {
    return body.message;
  }
  return fallback;
}

/** `Authorization` / `X-Tenant-Id` headers from explicit overrides, else the saved session. */
export async function authHeaders(overrides: Pick<ApiRequestOptions, 'token' | 'tenantId'> = {}): Promise<Record<string, string>> {
  let token = overrides.token?.trim();
  let tenantId = overrides.tenantId?.trim();

  if (!token || !tenantId) {
    try {
      const saved = await sessionStorage.read<StoredCredentials>();
      token ||= saved?.token?.trim();
      tenantId ||= saved?.tenantId?.trim();
    } catch {
      // Ignore session storage read errors
    }
  }

  return credentialHeaders(token, tenantId);
}

/** Builds the auth headers the API expects, skipping any missing credential. */
export function credentialHeaders(token?: string, tenantId?: string): Record<string, string> {
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (tenantId) headers['X-Tenant-Id'] = tenantId;
  return headers;
}

/**
 * Unwraps the `{ success, message, data }` envelope from a parsed response body.
 * Throws `ApiError` for HTTP errors and `success: false`; signals session expiry on 401.
 */
export function unwrapApiResponse(status: number, payload: unknown): unknown {
  const body: ApiEnvelope = isRecord(payload) ? payload : {};
  const ok = status >= 200 && status < 300;
  if (!ok || body.success === false) {
    if (status === 401) {
      authEvents.notifySessionExpired();
    }
    throw new ApiError(readMessage(body, 'Request failed'), status, body.errorCode ?? null);
  }
  return isRecord(payload) && payload.data !== undefined ? payload.data : payload;
}

function readPagination(payload: unknown): ApiPagination | null {
  if (!isRecord(payload) || !isRecord(payload.metadata)) return null;
  const parsed = apiPaginationSchema.safeParse(payload.metadata.pagination);
  return parsed.success ? parsed.data : null;
}

async function sendRequest(path: string, options: ApiRequestOptions): Promise<{ status: number; payload: unknown }> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...(await authHeaders(options)),
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  const targetUrl = `${publicEnv.apiUrl}${path}`;
  try {
    response = await fetch(targetUrl, {
      method: options.method ?? 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    console.error(`[API ERROR] Cannot reach ${targetUrl}:`, err instanceof Error ? err.message : err);
    throw new ApiError(`Cannot reach the server at ${publicEnv.apiUrl}. Check your network connection.`, 0);
  }

  let payload: unknown = {};
  try {
    payload = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiError('Request failed', response.status);
    }
  }

  return { status: response.status, payload };
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const { status, payload } = await sendRequest(path, options);
  // Callers parse the result with their feature's Zod schema; `T` defaults to `unknown` there.
  return unwrapApiResponse(status, payload) as T;
}

/** Like `apiRequest`, but also returns `metadata.pagination` from paginated list endpoints. */
export async function apiRequestResult<T>(path: string, options: ApiRequestOptions = {}): Promise<ApiResult<T>> {
  const { status, payload } = await sendRequest(path, options);
  const data = unwrapApiResponse(status, payload) as T;
  return { data, pagination: readPagination(payload) };
}

/** Walks every page of a paginated list endpoint and returns all items, unvalidated. */
export async function apiRequestAllPages(path: string, options: ApiRequestOptions = {}): Promise<unknown[]> {
  const separator = path.includes('?') ? '&' : '?';
  const items: unknown[] = [];
  for (let page = 1; ; page += 1) {
    const result = await apiRequestResult<unknown>(`${path}${separator}page=${page}&limit=${MAX_PAGE_LIMIT}`, options);
    if (Array.isArray(result.data)) items.push(...result.data);
    if (!result.pagination?.hasNextPage) return items;
  }
}
