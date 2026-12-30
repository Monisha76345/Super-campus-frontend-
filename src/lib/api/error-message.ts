import { ApiError, UserFacingError } from '@/lib/api/api-error';

const DEFAULT_ERROR_MESSAGE = 'Something went wrong. Please try again.';

/**
 * Logs technical/API errors and returns a safe, generic user-facing message.
 * Never exposes raw API routes, HTTP status errors, or stack traces in the UI.
 */
export function errorMessage(err: unknown, fallback = DEFAULT_ERROR_MESSAGE): string {
  console.error('[App Error]', err);

  if (err instanceof ApiError) {
    return fallback || DEFAULT_ERROR_MESSAGE;
  }

  if (err instanceof UserFacingError && err.message.trim()) {
    return err.message;
  }

  return fallback || DEFAULT_ERROR_MESSAGE;
}
